import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { detectUserLocation, type DetectedLocation } from "../lib/location";
import { findNearestLocation, type FlatLocation } from "../data/uzbekistanRegions";
import {
  buildDemoBundle,
  fetchWeatherBundle,
  getStoredApiKey,
  proxyEnabled,
  reverseGeocode,
  WeatherApiError,
} from "../services/weatherApi";
import type { WeatherBundle } from "../types/weather";

export type LoadState = "idle" | "locating" | "loading" | "ready" | "error";

export interface ActiveLocation {
  lat: number;
  lon: number;
  name: string;
  regionName?: string;
  source: "geolocation" | "ip" | "search" | "map" | "default";
}

const cache = new Map<string, { bundle: WeatherBundle; at: number }>();
const CACHE_TTL = 10 * 60 * 1000;
const keyOf = (lat: number, lon: number) => `${lat.toFixed(2)},${lon.toFixed(2)}`;

export function useWeather() {
  const [location, setLocation] = useState<ActiveLocation | null>(null);
  const [bundle, setBundle] = useState<WeatherBundle | null>(null);
  const [state, setState] = useState<LoadState>("locating");
  const [error, setError] = useState<string | null>(null);
  const [apiKeyVersion, setApiKeyVersion] = useState(0);
  const [isDemo, setIsDemo] = useState(false);
  const requestId = useRef(0);

  const load = useCallback(
    async (target: ActiveLocation, options?: { force?: boolean }) => {
      const id = ++requestId.current;
      setState("loading");
      setError(null);

      const key = keyOf(target.lat, target.lon);
      const cached = cache.get(key);
      if (!options?.force && cached && Date.now() - cached.at < CACHE_TTL) {
        setBundle(cached.bundle);
        setIsDemo(false);
        setState("ready");
        return;
      }

      try {
        if (!proxyEnabled && !getStoredApiKey()) {
          // API kaliti yo'q — demo ma'lumot bilan interfeysni ko'rsatamiz
          if (id !== requestId.current) return;
          setBundle(
            buildDemoBundle({
              lat: target.lat,
              lon: target.lon,
              city: target.name,
              source: "default",
            }),
          );
          setIsDemo(true);
          setState("ready");
          return;
        }

        const result = await fetchWeatherBundle(target.lat, target.lon);
        if (id !== requestId.current) return;

        cache.set(key, { bundle: result, at: Date.now() });
        setBundle(result);
        setIsDemo(false);
        setState("ready");
      } catch (err) {
        if (id !== requestId.current) return;
        const message =
          err instanceof WeatherApiError
            ? err.message
            : err instanceof Error
              ? err.message
              : "Noma'lum xatolik yuz berdi.";
        setError(message);
        setState("error");
      }
    },
    [],
  );

  const applyPoint = useCallback(
    async (
      lat: number,
      lon: number,
      meta: Partial<ActiveLocation> & { resolveName?: boolean; force?: boolean } = {},
    ) => {
      const nearest = findNearestLocation(lat, lon);
      let name = meta.name ?? nearest.name;
      let regionName = meta.regionName ?? nearest.regionName;

      if (meta.resolveName) {
        const place = await reverseGeocode(lat, lon);
        if (place) {
          name = place.name;
          regionName = place.region ?? place.country;
        }
      }

      const next: ActiveLocation = {
        lat,
        lon,
        name,
        regionName,
        source: meta.source ?? "map",
      };
      setLocation(next);
      await load(next, { force: meta.force });
    },
    [load],
  );

  const detect = useCallback(async () => {
    setState("locating");
    setError(null);
    const detected: DetectedLocation = await detectUserLocation();
    const nearest = findNearestLocation(detected.lat, detected.lon);
    const next: ActiveLocation = {
      lat: detected.lat,
      lon: detected.lon,
      name:
        detected.city && detected.city !== "Joriy joylashuv"
          ? detected.city
          : nearest.name,
      regionName: nearest.regionName,
      source: detected.source === "default" ? "default" : detected.source,
    };
    setLocation(next);
    await load(next);
  }, [load]);

  // Birinchi ochilishda joylashuvni aniqlash
  useEffect(() => {
    void detect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // API kalit yangilanganda qayta yuklash
  useEffect(() => {
    if (apiKeyVersion > 0 && location) {
      void load(location, { force: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKeyVersion]);

  const selectDistrict = useCallback(
    (flat: FlatLocation) => {
      void applyPoint(flat.lat, flat.lon, {
        name: flat.name,
        regionName: flat.regionName,
        source: "search",
        force: true,
      });
    },
    [applyPoint],
  );

  const pickOnMap = useCallback(
    (lat: number, lon: number) => {
      void applyPoint(lat, lon, { resolveName: true, source: "map", force: true });
    },
    [applyPoint],
  );

  const refresh = useCallback(() => {
    if (location) void load(location, { force: true });
  }, [load, location]);

  const notifyKeyChanged = useCallback(() => setApiKeyVersion((v) => v + 1), []);

  const label = useMemo(() => {
    if (!location) return "";
    return location.regionName && location.regionName !== location.name
      ? `${location.name}, ${location.regionName}`
      : location.name;
  }, [location]);

  return {
    location,
    bundle,
    state,
    error,
    isDemo,
    label,
    detect,
    selectDistrict,
    pickOnMap,
    refresh,
    notifyKeyChanged,
  };
}
