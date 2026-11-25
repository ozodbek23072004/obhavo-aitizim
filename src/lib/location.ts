export interface DetectedLocation {
  lat: number;
  lon: number;
  city: string;
  source: "geolocation" | "ip" | "default";
  accuracyKm?: number;
}

const DEFAULT_LOCATION: DetectedLocation = {
  lat: 41.2995,
  lon: 69.2401,
  city: "Toshkent",
  source: "default",
};

const withTimeout = async <T>(fn: (signal: AbortSignal) => Promise<T>, ms: number): Promise<T> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fn(controller.signal);
  } finally {
    clearTimeout(timer);
  }
};

interface IpProvider {
  name: string;
  url: string;
  parse: (data: Record<string, unknown>) => DetectedLocation | null;
}

const num = (value: unknown): number | null => {
  const n = typeof value === "string" ? Number.parseFloat(value) : value;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
};

const IP_PROVIDERS: IpProvider[] = [
  {
    name: "ipapi.co",
    url: "https://ipapi.co/json/",
    parse: (d) => {
      const lat = num(d.latitude);
      const lon = num(d.longitude);
      if (lat === null || lon === null) return null;
      return {
        lat,
        lon,
        city: typeof d.city === "string" && d.city ? d.city : "Noma'lum shahar",
        source: "ip",
      };
    },
  },
  {
    name: "ipwho.is",
    url: "https://ipwho.is/",
    parse: (d) => {
      if (d.success === false) return null;
      const lat = num(d.latitude);
      const lon = num(d.longitude);
      if (lat === null || lon === null) return null;
      return {
        lat,
        lon,
        city: typeof d.city === "string" && d.city ? d.city : "Noma'lum shahar",
        source: "ip",
      };
    },
  },
  {
    name: "ip-api.com",
    url: "http://ip-api.com/json/?fields=status,city,lat,lon",
    parse: (d) => {
      if (d.status !== "success") return null;
      const lat = num(d.lat);
      const lon = num(d.lon);
      if (lat === null || lon === null) return null;
      return {
        lat,
        lon,
        city: typeof d.city === "string" && d.city ? d.city : "Noma'lum shahar",
        source: "ip",
      };
    },
  },
];

async function detectByIp(): Promise<DetectedLocation | null> {
  for (const provider of IP_PROVIDERS) {
    try {
      const location = await withTimeout(async (signal) => {
        const res = await fetch(provider.url, { signal, headers: { Accept: "application/json" } });
        if (!res.ok) throw new Error(`IP provider ${provider.name}: ${res.status}`);
        const data = (await res.json()) as Record<string, unknown>;
        return provider.parse(data);
      }, 4500);
      if (location) return location;
    } catch {
      // keyingi provayderga o'tamiz
    }
  }
  return null;
}

function getBrowserPosition(timeout = 8000): Promise<GeolocationPosition | null> {
  return new Promise((resolve) => {
    if (!("geolocation" in navigator)) {
      resolve(null);
      return;
    }
    let settled = false;
    const finish = (value: GeolocationPosition | null) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };

    // Ba'zi brauzerlarda ruxsat so'rovi osilib qoladi — o'z taymerimiz bilan yopamiz.
    const timer = setTimeout(() => finish(null), timeout + 500);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        clearTimeout(timer);
        finish(pos);
      },
      () => {
        clearTimeout(timer);
        finish(null);
      },
      { timeout, enableHighAccuracy: false, maximumAge: 5 * 60 * 1000 },
    );
  });
}

/**
 * Joylashuvni aniqlash kaskadi:
 *  1) HTML5 Geolocation API
 *  2) IP orqali aniqlash (ipapi.co → ipwho.is → ip-api.com)
 *  3) Standart nuqta: Toshkent
 */
export async function detectUserLocation(): Promise<DetectedLocation> {
  if (typeof navigator === "undefined") return DEFAULT_LOCATION;

  if ("permissions" in navigator) {
    try {
      const status = await navigator.permissions.query({ name: "geolocation" as PermissionName });
      if (status.state === "denied") {
        const byIp = await detectByIp();
        return byIp ?? DEFAULT_LOCATION;
      }
    } catch {
      // permissions API ba'zi brauzerlarda mavjud emas — davom etamiz
    }
  }

  const position = await getBrowserPosition();
  if (position) {
    return {
      lat: position.coords.latitude,
      lon: position.coords.longitude,
      city: "Joriy joylashuv",
      source: "geolocation",
      accuracyKm: Number.isFinite(position.coords.accuracy)
        ? Math.round(position.coords.accuracy / 100) / 10
        : undefined,
    };
  }

  const byIp = await detectByIp();
  return byIp ?? DEFAULT_LOCATION;
}

/** Ikki nuqta orasidagi masofa (km) — Haversine */
export function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const R = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLon = ((bLon - aLon) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
