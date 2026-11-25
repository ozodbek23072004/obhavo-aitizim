import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useMemo, useRef } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { useTheme } from "./ThemeProvider";
import { cn } from "../lib/utils";

export interface MapPoint {
  lat: number;
  lon: number;
  label?: string;
}

const TILE_LIGHT =
  "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}";
const TILE_DARK =
  "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}";
const LABELS_LIGHT =
  "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}";
const LABELS_DARK =
  "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}";
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://www.esri.com/">Esri</a>';

function buildPin(color: string) {
  return L.divIcon({
    className: "meteo-pin",
    html: `
      <span style="position:relative;display:flex;height:32px;width:32px;align-items:center;justify-content:center">
        <span style="position:absolute;inset:0;border-radius:9999px;background:${color};opacity:.35;animation:pulseRing 2.6s ease-out infinite"></span>
        <span style="position:relative;display:grid;height:20px;width:20px;place-items:center;border-radius:9999px;border:2px solid #fff;background:${color};box-shadow:0 6px 16px -4px rgba(2,6,23,.7)">
          <span style="height:6px;width:6px;border-radius:9999px;background:#fff"></span>
        </span>
      </span>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
}

function ClickHandler({ onPick }: { onPick: (lat: number, lon: number) => void }) {
  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

function ViewController({ lat, lon, zoom }: { lat: number; lon: number; zoom?: number }) {
  const map = useMap();
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      map.setView([lat, lon], zoom ?? map.getZoom(), { animate: false });
      return;
    }
    map.flyTo([lat, lon], zoom ?? map.getZoom(), { duration: 1.1 });
  }, [lat, lon, zoom, map]);
  return null;
}

export function WeatherMap({
  point,
  onPick,
  onLocate,
  className,
  height = "h-[380px]",
  selectedLabel,
}: {
  point: MapPoint;
  onPick: (lat: number, lon: number) => void;
  onLocate?: () => void;
  className?: string;
  height?: string;
  selectedLabel?: string;
}) {
  const { theme } = useTheme();
  const pinIcon = useMemo(() => buildPin("#1f8bff"), []);

  return (
    <div className={cn("relative isolate overflow-hidden rounded-2xl", height, className)}>
      <MapContainer
        center={[point.lat, point.lon]}
        zoom={7}
        scrollWheelZoom
        className="h-full w-full"
        attributionControl
        zoomControl={false}
      >
        <TileLayer
          key={`base-${theme}`}
          url={theme === "dark" ? TILE_DARK : TILE_LIGHT}
          attribution={ATTRIBUTION}
          maxZoom={19}
          detectRetina
        />
        <TileLayer
          key={`labels-${theme}`}
          url={theme === "dark" ? LABELS_DARK : LABELS_LIGHT}
          maxZoom={19}
          opacity={theme === "dark" ? 0.85 : 0.7}
        />
        <ViewController lat={point.lat} lon={point.lon} />
        <ClickHandler onPick={onPick} />
        <Marker position={[point.lat, point.lon]} icon={pinIcon} />
      </MapContainer>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-[400] flex items-start justify-between gap-2 p-3">
        <div className="pointer-events-auto max-w-[85%] rounded-xl border border-white/60 bg-white/85 px-3 py-2 text-[11px] font-medium leading-tight text-slate-700 shadow-lg backdrop-blur-md dark:border-white/10 dark:bg-ink-900/85 dark:text-slate-200">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-brand-500" />
            Xaritani bosing — o'sha nuqta ob-havosi yuklanadi
          </span>
          {selectedLabel ? (
            <span className="mt-1 block truncate text-[10px] text-slate-500 dark:text-slate-400">
              {selectedLabel}
            </span>
          ) : null}
        </div>
      </div>

      <div className="absolute bottom-3 right-3 z-[500] flex flex-col items-end gap-2">
        {onLocate ? (
          <button
            type="button"
            onClick={onLocate}
            title="Joriy joylashuvga qaytish"
            className="grid h-9 w-9 place-items-center rounded-xl border border-white/60 bg-white/90 text-brand-600 shadow-lg backdrop-blur-md transition hover:bg-white dark:border-white/10 dark:bg-ink-900/90 dark:text-brand-300 dark:hover:bg-ink-850"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3.5" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3" strokeLinecap="round" />
            </svg>
          </button>
        ) : null}
        <div className="rounded-xl border border-white/60 bg-white/90 px-2.5 py-1.5 text-center text-[10px] font-semibold tabular-nums text-slate-600 shadow backdrop-blur-md dark:border-white/10 dark:bg-ink-900/90 dark:text-slate-300">
          {point.lat.toFixed(3)}, {point.lon.toFixed(3)}
        </div>
      </div>
    </div>
  );
}

export default WeatherMap;
