#!/usr/bin/env node
/**
 * =============================================================================
 *  obhavo.aitizim.uz — OpenWeatherMap proxy backend
 * -----------------------------------------------------------------------------
 *  Maqsad: OpenWeatherMap API kalitini brauzerga chiqarmaslik.
 *  Frontend faqat /api/* ga so'rov yuboradi, kalit esa shu serverda (env) turadi.
 *
 *  Marshrutlar (GET):
 *    /api/health            → { ok, hasKey }
 *    /api/weather?lat&lon   → 2.5/weather
 *    /api/forecast?lat&lon  → 2.5/forecast
 *    /api/air?lat&lon       → 2.5/air_pollution
 *    /api/uv?lat&lon        → 3.0/onecall (obuna bo'lmasa { uvi: null })
 *    /api/reverse?lat&lon   → geo/1.0/reverse
 *    /api/geocode?q&limit   → geo/1.0/direct
 *
 *  Tashqi bog'liqlik yo'q — faqat Node.js standart kutubxonalari (Node 18+).
 * =============================================================================
 */

import http from "node:http";

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || "127.0.0.1";
const KEY = (process.env.OWM_API_KEY || "").trim();
const OWM_BASE = "https://api.openweathermap.org";
const UPSTREAM_TIMEOUT = Number(process.env.UPSTREAM_TIMEOUT_MS || 12000);
const CACHE_TTL = Number(process.env.CACHE_TTL_MS || 120000);
const RATE_LIMIT = Number(process.env.RATE_LIMIT_PER_MIN || 180);

/** @type {Map<string, { at: number, status: number, body: unknown }>} */
const cache = new Map();
/** @type {Map<string, { count: number, reset: number }>} */
const rate = new Map();

const now = () => Date.now();

/* ----------------------------- yordamchi ------------------------------- */

function sendJson(res, status, body, cacheSeconds = 0) {
  const payload = JSON.stringify(body ?? null);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": cacheSeconds > 0 ? `public, max-age=${cacheSeconds}` : "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex",
  });
  res.end(payload);
}

function clientIp(req) {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.length > 0) return fwd.split(",")[0].trim();
  return req.socket.remoteAddress || "unknown";
}

function allowRequest(ip) {
  const t = now();
  const entry = rate.get(ip);
  if (!entry || t > entry.reset) {
    rate.set(ip, { count: 1, reset: t + 60_000 });
    return true;
  }
  entry.count += 1;
  return entry.count <= RATE_LIMIT;
}

function coord(value, min, max) {
  if (value === null || value === "") return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < min || n > max) return null;
  return Math.round(n * 10000) / 10000;
}

function boundedLimit(value, fallback = 1, max = 10) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(1, Math.trunc(n)));
}

async function upstream(path, params) {
  const url = `${OWM_BASE}${path}?${new URLSearchParams(params).toString()}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    const text = await res.text();
    let body = null;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      body = { message: text.slice(0, 300) };
    }
    return { status: res.status, body };
  } finally {
    clearTimeout(timer);
  }
}

/** OWM'ga so'rov + TTL kesh. `metric` — units/lang qo'shilsinmi (geo uchun false). */
async function passthrough(path, params, { metric = true } = {}) {
  const full = { ...params, appid: KEY };
  if (metric) {
    full.units = "metric";
    full.lang = "uz";
  }
  const cacheKey = `${path}?${new URLSearchParams(full).toString()}`;

  const hit = cache.get(cacheKey);
  if (hit && now() - hit.at < CACHE_TTL) {
    return { status: hit.status, body: hit.body };
  }

  const { status, body } = await upstream(path, full);
  if (status === 200) {
    cache.set(cacheKey, { at: now(), status, body });
  }
  return { status, body };
}

const badCoords = () => ({
  status: 400,
  body: { message: "lat/lon qiymatlari noto'g'ri" },
});

/* ------------------------------ marshrutlar ----------------------------- */

const routes = {
  "/api/health": async () => ({
    status: 200,
    body: { ok: true, hasKey: Boolean(KEY), time: new Date().toISOString() },
    cache: 0,
  }),

  "/api/weather": async (u) => {
    const lat = coord(u.searchParams.get("lat"), -90, 90);
    const lon = coord(u.searchParams.get("lon"), -180, 180);
    if (lat === null || lon === null) return badCoords();
    return { ...(await passthrough("/data/2.5/weather", { lat, lon })), cache: CACHE_TTL / 1000 };
  },

  "/api/forecast": async (u) => {
    const lat = coord(u.searchParams.get("lat"), -90, 90);
    const lon = coord(u.searchParams.get("lon"), -180, 180);
    if (lat === null || lon === null) return badCoords();
    return { ...(await passthrough("/data/2.5/forecast", { lat, lon })), cache: CACHE_TTL / 1000 };
  },

  "/api/air": async (u) => {
    const lat = coord(u.searchParams.get("lat"), -90, 90);
    const lon = coord(u.searchParams.get("lon"), -180, 180);
    if (lat === null || lon === null) return badCoords();
    return { ...(await passthrough("/data/2.5/air_pollution", { lat, lon })), cache: CACHE_TTL / 1000 };
  },

  "/api/uv": async (u) => {
    const lat = coord(u.searchParams.get("lat"), -90, 90);
    const lon = coord(u.searchParams.get("lon"), -180, 180);
    if (lat === null || lon === null) return badCoords();

    // One Call 3.0 ko'p kalitlarda pullik obuna talab qiladi.
    const { status, body } = await passthrough("/data/3.0/onecall", {
      lat,
      lon,
      exclude: "minutely,hourly,daily,alerts",
    });
    const uvi = status === 200 && body && typeof body.current?.uvi === "number" ? body.current.uvi : null;
    return {
      status: 200,
      body: { uvi, available: uvi !== null },
      cache: uvi === null ? 60 : 300,
    };
  },

  "/api/reverse": async (u) => {
    const lat = coord(u.searchParams.get("lat"), -90, 90);
    const lon = coord(u.searchParams.get("lon"), -180, 180);
    if (lat === null || lon === null) return badCoords();
    const limit = boundedLimit(u.searchParams.get("limit"), 1, 10);
    return { ...(await passthrough("/geo/1.0/reverse", { lat, lon, limit }, { metric: false })), cache: 3600 };
  },

  "/api/geocode": async (u) => {
    const q = (u.searchParams.get("q") || "").trim();
    if (q.length < 2) return { status: 400, body: { message: "q juda qisqa" } };
    const limit = boundedLimit(u.searchParams.get("limit"), 5, 10);
    return { ...(await passthrough("/geo/1.0/direct", { q, limit }, { metric: false })), cache: 3600 };
  },
};

/* -------------------------------- server -------------------------------- */

const server = http.createServer(async (req, res) => {
  const started = now();
  try {
    if (req.method !== "GET" && req.method !== "HEAD") {
      return sendJson(res, 405, { message: "Faqat GET qo'llab-quvvatlanadi" });
    }
    if (!allowRequest(clientIp(req))) {
      return sendJson(res, 429, { message: "So'rovlar limiti oshdi. Bir ozdan keyin urinib ko'ring." });
    }

    const u = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const pathname = u.pathname.replace(/\/+$/, "") || "/api/health";
    const handler = routes[pathname];

    if (!handler) return sendJson(res, 404, { message: "Topilmadi" });
    if (!KEY && pathname !== "/api/health") {
      return sendJson(res, 503, { message: "Serverda OpenWeatherMap kaliti sozlanmagan" });
    }

    const out = await handler(u);
    sendJson(res, out.status ?? 200, out.body, out.cache ?? 0);
  } catch (err) {
    const aborted = err instanceof Error && err.name === "AbortError";
    console.error(`[obhavo-api] ${req.method} ${req.url} →`, aborted ? "timeout" : (err?.message ?? err));
    sendJson(res, aborted ? 504 : 502, {
      message: aborted ? "OpenWeatherMap javob bermadi (timeout)" : "OpenWeatherMap bilan aloqa xatosi",
    });
  } finally {
    if (process.env.LOG_REQUESTS === "1") {
      console.log(`[obhavo-api] ${req.method} ${req.url} ${now() - started}ms`);
    }
  }
});

// Kesh va rate-limit xaritalarini vaqti-vaqti bilan tozalash
const sweeper = setInterval(() => {
  const t = now();
  for (const [k, v] of cache) if (t - v.at > CACHE_TTL * 2) cache.delete(k);
  for (const [k, v] of rate) if (t > v.reset + 120_000) rate.delete(k);
}, 300_000);
sweeper.unref();

server.listen(PORT, HOST, () => {
  console.log(`[obhavo-api] http://${HOST}:${PORT} ishga tushdi (kalit: ${KEY ? "bor" : "yo'q"})`);
});

for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => {
    console.log(`[obhavo-api] ${sig} — to'xtatilmoqda...`);
    server.close(() => process.exit(0));
  });
}
