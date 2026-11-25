import type {
  AirQuality,
  CurrentWeather,
  ForecastBundle,
  ForecastPoint,
  WeatherBundle,
} from "../types/weather";
import type { DetectedLocation } from "../lib/location";

const BASE = "https://api.openweathermap.org/data/2.5";
const GEO = "https://api.openweathermap.org/geo/1.0";
const ONE_CALL = "https://api.openweathermap.org/data/3.0/onecall";
const STORAGE_KEY = "meteo:api-key";

/**
 * Proxy backend manzili. Agar `VITE_API_BASE` berilgan bo'lsa (masalan `/api`),
 * ilova OpenWeatherMap'ga to'g'ridan-to'g'ri emas, balki backend orqali murojaat
 * qiladi — API kalit brauzerga umuman chiqmaydi.
 */
const API_BASE = ((import.meta.env as Record<string, string | undefined>).VITE_API_BASE || "")
  .trim()
  .replace(/\/+$/, "");

/** `true` bo'lsa so'rovlar proxy-backend orqali ketadi (kalit serverda). */
export const proxyEnabled = API_BASE.length > 0;

export class WeatherApiError extends Error {
  status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.name = "WeatherApiError";
    this.status = status;
  }
}

/* ------------------------------------------------------------------ */
/*  API kalit boshqaruvi                                              */
/* ------------------------------------------------------------------ */

export function getStoredApiKey(): string {
  if (typeof localStorage !== "undefined") {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && stored.trim().length > 0) return stored.trim();
  }
  const env = import.meta.env as Record<string, string | undefined>;
  return (env.VITE_WEATHER_API_KEY || env.VITE_OPENWEATHER_API_KEY || "").trim();
}

export function saveApiKey(key: string): void {
  const clean = key.trim();
  if (clean) localStorage.setItem(STORAGE_KEY, clean);
  else localStorage.removeItem(STORAGE_KEY);
}

export function hasEnvApiKey(): boolean {
  const env = import.meta.env as Record<string, string | undefined>;
  return Boolean(env.VITE_WEATHER_API_KEY || env.VITE_OPENWEATHER_API_KEY);
}

export function maskKey(key: string): string {
  if (!key) return "";
  if (key.length <= 8) return "•".repeat(key.length);
  return `${key.slice(0, 4)}${"•".repeat(Math.max(4, key.length - 8))}${key.slice(-4)}`;
}

/* ------------------------------------------------------------------ */
/*  Kalitni tekshirish                                                */
/* ------------------------------------------------------------------ */

export async function validateApiKey(key: string): Promise<boolean> {
  try {
    const res = await fetch(
      `${BASE}/weather?lat=41.2995&lon=69.2401&appid=${encodeURIComponent(key)}&units=metric`,
    );
    return res.ok;
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/*  Xom API javoblari                                                 */
/* ------------------------------------------------------------------ */

interface RawCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

interface RawMain {
  temp: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  pressure: number;
  humidity: number;
}

interface RawWind {
  speed: number;
  deg: number;
  gust?: number;
}

interface RawClouds {
  all: number;
}

interface RawRain {
  "1h"?: number;
  "3h"?: number;
}

interface RawCurrentResponse {
  dt: number;
  name: string;
  sys: { country?: string; sunrise?: number; sunset?: number };
  main: RawMain;
  wind: RawWind;
  clouds: RawClouds;
  visibility?: number;
  weather: RawCondition[];
  rain?: RawRain;
  snow?: RawRain;
}

interface RawForecastItem {
  dt: number;
  main: RawMain;
  weather: RawCondition[];
  clouds: RawClouds;
  wind: RawWind;
  visibility?: number;
  pop?: number;
  rain?: RawRain;
  snow?: RawRain;
  sys?: { pod?: string };
}

interface RawForecastResponse {
  city: {
    name: string;
    country: string;
    sunrise: number;
    sunset: number;
    timezone: number;
  };
  list: RawForecastItem[];
}

interface RawAirResponse {
  list: Array<{
    main: { aqi: number };
    components: {
      pm2_5: number;
      pm10: number;
      no2: number;
      o3: number;
    };
  }>;
}

interface RawOneCall {
  current?: { uvi?: number };
  daily?: Array<{ uvi?: number }>;
}

/* ------------------------------------------------------------------ */
/*  Yordamchi                                                         */
/* ------------------------------------------------------------------ */

const num = (value: unknown, fallback = 0): number =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

async function request<T>(url: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url);
  } catch {
    throw new WeatherApiError(
      "Tarmoqqa ulanib bo'lmadi. Internet aloqasini tekshiring.",
      0,
    );
  }

  if (!res.ok) {
    if (res.status === 401) {
      throw new WeatherApiError(
        "API kalit noto'g'ri yoki hali faollashmagan. OpenWeatherMap kalitlari yangi hisobda 10-60 daqiqada faollashadi.",
        401,
      );
    }
    if (res.status === 404) {
      throw new WeatherApiError("Bu koordinatalar uchun ob-havo topilmadi.", 404);
    }
    if (res.status === 429) {
      throw new WeatherApiError("So'rovlar limiti tugadi. Bir ozdan keyin qayta urinib ko'ring.", 429);
    }
    throw new WeatherApiError(`OpenWeatherMap xatosi (${res.status}).`, res.status);
  }

  return (await res.json()) as T;
}

/** To'g'ridan-to'g'ri OWM manzilidan proxy yo'liga o'tkazish */
const PROXY_PATH: Record<string, string> = {
  [`${BASE}/weather`]: "/weather",
  [`${BASE}/forecast`]: "/forecast",
  [`${BASE}/air_pollution`]: "/air",
};

const buildUrl = (path: string, params: Record<string, string | number>) => {
  const search = new URLSearchParams({ units: "metric", lang: "uz" });
  for (const [k, v] of Object.entries(params)) search.set(k, String(v));
  if (proxyEnabled) {
    const suffix = PROXY_PATH[path] ?? path.replace(/^https?:\/\/[^/]+/, "");
    return `${API_BASE}${suffix}?${search.toString()}`;
  }
  search.set("appid", getStoredApiKey());
  return `${path}?${search.toString()}`;
};

/* ------------------------------------------------------------------ */
/*  Normalizatsiya                                                    */
/* ------------------------------------------------------------------ */

const UZ_THUNDER_DESCRIPTIONS: Record<number, string> = {
  210: "yengil momaqaldiroq",
  211: "momaqaldiroq",
  212: "kuchli momaqaldiroq",
  221: "tarqoq momaqaldiroq",
};

/** OpenWeatherMap `weather.id` kodi bo'yicha o'zbekcha izoh */
export function uzConditionDescription(id: number, fallback = "noma'lum holat"): string {
  if (id >= 200 && id <= 232) return UZ_THUNDER_DESCRIPTIONS[id] ?? "momaqaldiroqli yomg'ir";
  if (id >= 300 && id <= 321) return "mayda yomg'ir";
  if (id === 500) return "yengil yomg'ir";
  if (id === 501) return "o'rtacha yomg'ir";
  if (id === 502 || id === 503 || id === 504) return "kuchli yomg'ir";
  if (id === 511) return "muzlagan yomg'ir";
  if (id >= 520 && id <= 531) return "jala";
  if (id === 611 || id === 612 || id === 613 || id === 615 || id === 616) return "muzli qor";
  if (id === 600) return "yengil qor";
  if (id === 601) return "qor";
  if (id === 602 || id === 622) return "kuchli qor";
  if (id === 620 || id === 621) return "qor jala";
  if (id === 701 || id === 741) return "tuman";
  if (id === 711) return "tutun";
  if (id === 721) return "tuman (gaze)";
  if (id === 731 || id === 751 || id === 761) return "chang bo'roni";
  if (id === 762) return "vulqon kuli";
  if (id === 771) return "kuchli shamol";
  if (id === 781) return "tornado";
  if (id === 800) return "ochiq osmon";
  if (id === 801) return "ozgina bulutli";
  if (id === 802) return "qisman bulutli";
  if (id === 803) return "bulutli";
  if (id === 804) return "quyuq bulutli";
  return fallback;
}

const normalizeCondition = (raw?: RawCondition): RawCondition => {
  const base = raw ?? { id: 800, main: "Clear", description: "ochiq osmon", icon: "01d" };
  return { ...base, description: uzConditionDescription(base.id, base.description) };
};

const isDayIcon = (icon: string) => icon.endsWith("d");

function normalizeCurrent(raw: RawCurrentResponse): CurrentWeather {
  const condition = normalizeCondition(raw.weather?.[0]);
  return {
    dt: raw.dt,
    name: raw.name || "Noma'lum",
    country: raw.sys?.country,
    temp: round1(num(raw.main?.temp)),
    feelsLike: round1(num(raw.main?.feels_like)),
    tempMin: round1(num(raw.main?.temp_min)),
    tempMax: round1(num(raw.main?.temp_max)),
    humidity: Math.round(num(raw.main?.humidity)),
    pressure: Math.round(num(raw.main?.pressure)),
    windSpeed: round1(num(raw.wind?.speed)),
    windDeg: Math.round(num(raw.wind?.deg)),
    windGust: raw.wind?.gust !== undefined ? round1(num(raw.wind.gust)) : undefined,
    clouds: Math.round(num(raw.clouds?.all)),
    visibility: Math.round(num(raw.visibility, 10000)),
    condition: {
      id: condition.id,
      main: condition.main,
      description: condition.description,
      icon: condition.icon,
    },
    sunrise: num(raw.sys?.sunrise, raw.dt),
    sunset: num(raw.sys?.sunset, raw.dt),
    isDay: isDayIcon(condition.icon),
    rain1h: raw.rain?.["1h"],
    snow1h: raw.snow?.["1h"],
  };
}

function round1(value: number) {
  return Math.round(value * 10) / 10;
}

function normalizeForecast(raw: RawForecastResponse): ForecastBundle {
  const points: ForecastPoint[] = (raw.list ?? []).map((item) => {
    const condition = normalizeCondition(item.weather?.[0]);
    return {
      dt: item.dt,
      temp: round1(num(item.main?.temp)),
      feelsLike: round1(num(item.main?.feels_like)),
      tempMin: round1(num(item.main?.temp_min)),
      tempMax: round1(num(item.main?.temp_max)),
      humidity: Math.round(num(item.main?.humidity)),
      pressure: Math.round(num(item.main?.pressure)),
      windSpeed: round1(num(item.wind?.speed)),
      windDeg: Math.round(num(item.wind?.deg)),
      clouds: Math.round(num(item.clouds?.all)),
      pop: Math.round(num(item.pop) * 100),
      rain3h: num(item.rain?.["3h"], 0),
      snow3h: num(item.snow?.["3h"], 0),
      visibility: Math.round(num(item.visibility, 10000)),
      condition: {
        id: condition.id,
        main: condition.main,
        description: condition.description,
        icon: condition.icon,
      },
      isDay: item.sys?.pod ? item.sys.pod === "d" : isDayIcon(condition.icon),
    };
  });

  return {
    city: {
      name: raw.city?.name || "Noma'lum",
      country: raw.city?.country || "",
      sunrise: num(raw.city?.sunrise),
      sunset: num(raw.city?.sunset),
      timezone: num(raw.city?.timezone),
    },
    points,
  };
}

function normalizeAir(raw: RawAirResponse): AirQuality | null {
  const entry = raw.list?.[0];
  if (!entry) return null;
  return {
    aqi: Math.round(num(entry.main?.aqi)),
    pm2_5: round1(num(entry.components?.pm2_5)),
    pm10: round1(num(entry.components?.pm10)),
    no2: round1(num(entry.components?.no2)),
    o3: round1(num(entry.components?.o3)),
  };
}

/* ------------------------------------------------------------------ */
/*  UV indeks                                                         */
/* ------------------------------------------------------------------ */

/** UV indeks ob-havo modelidan taxminan hisoblanadi (One Call 3.0 tarif talab qiladi) */
function estimateUvIndex(args: {
  dt: number;
  sunrise: number;
  sunset: number;
  clouds: number;
  lat: number;
  month: number;
}): number {
  const { dt, sunrise, sunset, clouds, lat, month } = args;
  if (dt <= sunrise || dt >= sunset) return 0;
  const dayProgress = (dt - sunrise) / Math.max(1, sunset - sunrise);
  const solarNoonFactor = Math.sin(Math.PI * dayProgress);

  // Quyosh balandligining yillik/fazoviy taxmini
  const seasonal = 0.62 + 0.38 * Math.cos(((month - 6.5) / 12) * 2 * Math.PI);
  const latitudeFactor = 1 - Math.min(0.55, Math.max(0, (lat - 38) * 0.045));
  const cloudFactor = 1 - (clouds / 100) * 0.72;

  const uv = 10.5 * solarNoonFactor * seasonal * latitudeFactor * cloudFactor;
  return Math.max(0, Math.round(uv * 10) / 10);
}

async function fetchUvIndex(
  lat: number,
  lon: number,
  current: CurrentWeather,
): Promise<{ value: number | null; estimated: boolean }> {
  if (proxyEnabled) {
    try {
      const data = await request<{ uvi: number | null }>(`${API_BASE}/uv?lat=${lat}&lon=${lon}`);
      if (typeof data.uvi === "number" && Number.isFinite(data.uvi)) {
        return { value: Math.round(data.uvi * 10) / 10, estimated: false };
      }
    } catch {
      // pastdagi taxminiy hisobga o'tamiz
    }
  } else {
    const key = getStoredApiKey();
    if (key) {
      try {
        const url = `${ONE_CALL}?lat=${lat}&lon=${lon}&exclude=minutely,hourly,alerts&units=metric&appid=${key}`;
        const raw = await request<RawOneCall>(url);
        const direct = raw.current?.uvi ?? raw.daily?.[0]?.uvi;
        if (typeof direct === "number" && Number.isFinite(direct)) {
          return { value: Math.round(direct * 10) / 10, estimated: false };
        }
      } catch {
        // One Call 3.0 ko'p kalitlarda obuna talab qiladi — taxminga o'tamiz.
      }
    }
  }

  const estimated = estimateUvIndex({
    dt: current.dt,
    sunrise: current.sunrise,
    sunset: current.sunset,
    clouds: current.clouds,
    lat,
    month: new Date(current.dt * 1000).getMonth() + 1,
  });
  return { value: estimated, estimated: true };
}

/* ------------------------------------------------------------------ */
/*  Asosiy so'rovlar                                                  */
/* ------------------------------------------------------------------ */

export async function fetchWeatherBundle(
  lat: number,
  lon: number,
): Promise<WeatherBundle> {
  if (!proxyEnabled && !getStoredApiKey()) {
    throw new WeatherApiError(
      "OpenWeatherMap API kaliti topilmadi. Sozlamalar oynasidan kalitni kiriting.",
      401,
    );
  }

  const currentUrl = buildUrl(`${BASE}/weather`, { lat, lon });
  const forecastUrl = buildUrl(`${BASE}/forecast`, { lat, lon });

  const [currentRaw, forecastRaw] = await Promise.all([
    request<RawCurrentResponse>(currentUrl),
    request<RawForecastResponse>(forecastUrl),
  ]);

  const current = normalizeCurrent(currentRaw);
  const forecast = normalizeForecast(forecastRaw);

  const [uvResult, airResult] = await Promise.all([
    fetchUvIndex(lat, lon, current),
    (async (): Promise<AirQuality | null> => {
      try {
        const airUrl = buildUrl(`${BASE}/air_pollution`, { lat, lon });
        return normalizeAir(await request<RawAirResponse>(airUrl));
      } catch {
        return null;
      }
    })(),
  ]);

  return {
    current,
    forecast,
    uvIndex: uvResult.value,
    uvEstimated: uvResult.estimated,
    air: airResult,
    fetchedAt: Date.now(),
  };
}

export interface ReversePlace {
  name: string;
  region?: string;
  country: string;
  lat: number;
  lon: number;
}

interface RawGeoResponse {
  name?: string;
  local_names?: Record<string, string>;
  country?: string;
  state?: string;
  lat?: number;
  lon?: number;
}

/** OpenWeatherMap Reverse Geocoding */
export async function reverseGeocode(lat: number, lon: number): Promise<ReversePlace | null> {
  if (!proxyEnabled && !getStoredApiKey()) return null;
  try {
    const url = proxyEnabled
      ? `${API_BASE}/reverse?lat=${lat}&lon=${lon}&limit=1`
      : `${GEO}/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${getStoredApiKey()}`;
    const data = await request<RawGeoResponse[]>(url);
    const first = Array.isArray(data) ? data[0] : null;
    if (!first) return null;
    const name = first.local_names?.uz || first.name || "Noma'lum joy";
    return {
      name,
      region: first.state,
      country: first.country ?? "",
      lat: first.lat ?? lat,
      lon: first.lon ?? lon,
    };
  } catch {
    return null;
  }
}

export interface GeoSearchResult {
  name: string;
  region?: string;
  country: string;
  lat: number;
  lon: number;
}

/** OpenWeatherMap Geocoding (shahar qidirish) */
export async function geocodeCity(query: string, limit = 5): Promise<GeoSearchResult[]> {
  if (query.trim().length < 2) return [];
  if (!proxyEnabled && !getStoredApiKey()) return [];
  try {
    const url = proxyEnabled
      ? `${API_BASE}/geocode?q=${encodeURIComponent(query)}&limit=${limit}`
      : `${GEO}/direct?q=${encodeURIComponent(query)}&limit=${limit}&appid=${getStoredApiKey()}`;
    const data = await request<RawGeoResponse[]>(url);
    return (data ?? []).map((item) => ({
      name: item.local_names?.uz || item.name || query,
      region: item.state,
      country: item.country ?? "",
      lat: num(item.lat),
      lon: num(item.lon),
    }));
  } catch {
    return [];
  }
}

/** Demo rejim uchun namunaviy ma'lumotlar (API kalitsiz UI sinovi) */
export function buildDemoBundle(location: DetectedLocation): WeatherBundle {
  const now = Math.floor(Date.now() / 1000);
  const baseTemp = 18;
  const points: ForecastPoint[] = Array.from({ length: 40 }).map((_, i) => {
    const dt = now + i * 3 * 3600;
    const hour = new Date(dt * 1000).getHours();
    const diurnal = Math.sin(((hour - 6) / 24) * 2 * Math.PI) * 6;
    const trend = Math.sin((i / 40) * Math.PI * 2) * 3;
    const temp = round1(baseTemp + diurnal + trend);
    const humidity = Math.round(
      Math.max(20, Math.min(95, 62 - diurnal * 2.4 + Math.sin(i / 3) * 6)),
    );
    const pop = Math.round(Math.max(0, Math.min(100, 18 + Math.sin(i / 2.6) * 22 + (i > 24 ? 18 : 0))));
    const hourOfDay = ((now + i * 10800) / 3600) % 24;
    return {
      dt,
      temp,
      feelsLike: round1(temp - 1.2),
      tempMin: round1(temp - 1.5),
      tempMax: round1(temp + 1.5),
      humidity,
      pressure: Math.round(1014 + Math.sin(i / 5) * 3),
      windSpeed: round1(2.4 + Math.abs(Math.sin(i / 4)) * 3),
      windDeg: Math.round((i * 37) % 360),
      clouds: Math.round(Math.max(0, Math.min(100, pop * 0.9))),
      pop,
      rain3h: pop > 55 ? round1((pop - 50) / 20) : 0,
      snow3h: 0,
      visibility: Math.round(9000 + Math.sin(i / 6) * 1000),
      condition:
        pop > 65
          ? { id: 500, main: "Rain", description: "yengil yomg'ir", icon: hourOfDay > 6 && hourOfDay < 19 ? "10d" : "10n" }
          : pop > 30
            ? { id: 802, main: "Clouds", description: "qisman bulutli", icon: "03d" }
            : { id: 800, main: "Clear", description: "ochiq osmon", icon: "01d" },
      isDay: hourOfDay > 6 && hourOfDay < 19,
    };
  });

  const first = points[0];
  return {
    current: {
      dt: now,
      name: location.city,
      country: "UZ",
      temp: first.temp,
      feelsLike: first.feelsLike,
      tempMin: first.tempMin,
      tempMax: first.tempMax,
      humidity: first.humidity,
      pressure: first.pressure,
      windSpeed: first.windSpeed,
      windDeg: first.windDeg,
      clouds: first.clouds,
      visibility: first.visibility,
      condition: first.condition,
      sunrise: now - 6 * 3600,
      sunset: now + 6 * 3600,
      isDay: true,
    },
    forecast: {
      city: {
        name: location.city,
        country: "UZ",
        sunrise: now - 6 * 3600,
        sunset: now + 6 * 3600,
        timezone: 5 * 3600,
      },
      points,
    },
    uvIndex: 5.2,
    uvEstimated: true,
    air: { aqi: 2, pm2_5: 12.4, pm10: 24.1, no2: 8.6, o3: 62.3 },
    fetchedAt: Date.now(),
  };
}
