import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  Compass,
  Droplets,
  Eye,
  Gauge,
  Sunrise,
  Sunset,
  Thermometer,
  Wind,
} from "lucide-react";
import { formatHour, formatNumber, uvLevel, visibilityLabel, windArrowRotation, windDirection } from "../lib/format";
import { cn } from "../lib/utils";
import { conditionGradient, weatherIcon } from "./WeatherIcon";
import type { CurrentWeather, AirQuality } from "../types/weather";

export function CurrentWeatherCard({
  current,
  uvIndex,
  uvEstimated,
  air,
  locationLabel,
  isDemo,
}: {
  current: CurrentWeather;
  uvIndex: number | null;
  uvEstimated: boolean;
  air: AirQuality | null;
  locationLabel: string;
  isDemo: boolean;
}) {
  const uv = uvIndex !== null ? uvLevel(uvIndex) : null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-3xl"
    >
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-br",
          conditionGradient(current.condition.id, current.isDay),
        )}
      />
      <div className="absolute inset-0 grid-noise opacity-[0.12]" />
      <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/15 blur-3xl" />
      <div className="absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-black/20 blur-3xl" />

      <div className="relative p-5 text-white sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70">
              Joriy ob-havo
              {isDemo ? (
                <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[9px] tracking-normal text-amber-100 ring-1 ring-amber-300/40">
                  demo
                </span>
              ) : null}
            </p>
            <h2 className="mt-1 truncate font-display text-lg font-bold tracking-tight sm:text-xl">
              {locationLabel}
            </h2>
            <p className="mt-0.5 text-xs text-white/65">
              {new Date(current.dt * 1000).toLocaleString("uz-UZ", {
                day: "numeric",
                month: "long",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="drop-shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
            >
              {weatherIcon(current.condition.id, current.isDay, "h-16 w-16 sm:h-20 sm:w-20")}
            </motion.div>
            <div className="text-right">
              <div className="font-display text-5xl font-extrabold leading-none tracking-tighter tabular-nums sm:text-6xl">
                {Math.round(current.temp)}
                <span className="align-top text-2xl font-bold text-white/70">°C</span>
              </div>
              <p className="mt-1.5 max-w-[150px] text-xs font-medium capitalize text-white/80">
                {current.condition.description}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/80">
          <span className="inline-flex items-center gap-1">
            <Thermometer className="h-3.5 w-3.5" />
            Sezilishi <b className="text-white">{formatNumber(current.feelsLike)}°</b>
          </span>
          <span className="inline-flex items-center gap-1">
            <ArrowUp className="h-3.5 w-3.5 text-rose-200" />
            {formatNumber(current.tempMax)}°
          </span>
          <span className="inline-flex items-center gap-1">
            <ArrowDown className="h-3.5 w-3.5 text-sky-200" />
            {formatNumber(current.tempMin)}°
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Wind className="h-3.5 w-3.5" />
            <span
              style={{ transform: `rotate(${windArrowRotation(current.windDeg)}deg)` }}
              className="inline-block"
            >
              <ArrowUp className="h-3 w-3" />
            </span>
            {formatNumber(current.windSpeed)} m/s · {windDirection(current.windDeg)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Sunrise className="h-3.5 w-3.5 text-amber-200" />
            {formatHour(current.sunrise)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Sunset className="h-3.5 w-3.5 text-orange-200" />
            {formatHour(current.sunset)}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          <MetricCell icon={<Droplets className="h-3.5 w-3.5" />} label="Namlik" value={`${current.humidity}%`} />
          <MetricCell icon={<Gauge className="h-3.5 w-3.5" />} label="Bosim" value={`${current.pressure} hPa`} />
          <MetricCell icon={<CloudIcon />} label="Bulutlilik" value={`${current.clouds}%`} />
          <MetricCell
            icon={<Eye className="h-3.5 w-3.5" />}
            label="Ko'rinuvchanlik"
            value={visibilityLabel(current.visibility)}
          />
          <MetricCell
            icon={<Compass className="h-3.5 w-3.5" />}
            label="Shamol"
            value={`${formatNumber(current.windSpeed)} m/s`}
          />
          <MetricCell
            icon={<Sunrise className="h-3.5 w-3.5" />}
            label="UV indeks"
            value={uvIndex !== null ? `${formatNumber(uvIndex)}${uvEstimated ? " ~" : ""}` : "—"}
            hint={uv ? uv.label : undefined}
          />
          {air ? (
            <MetricCell
              icon={<Droplets className="h-3.5 w-3.5" />}
              label="Havo sifati"
              value={`AQI ${air.aqi}`}
              hint={`PM2.5 ${formatNumber(air.pm2_5)} µg/m³`}
            />
          ) : null}
          <MetricCell
            icon={<Droplets className="h-3.5 w-3.5" />}
            label="Yog'ingarchilik"
            value={
              current.rain1h
                ? `${formatNumber(current.rain1h)} mm`
                : current.snow1h
                  ? `${formatNumber(current.snow1h)} mm`
                  : "0 mm"
            }
          />
        </div>
      </div>
    </motion.section>
  );
}

function MetricCell({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-white/15 bg-white/10 px-2.5 py-2 backdrop-blur-md">
      <div className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-white/60">
        {icon}
        <span className="truncate">{label}</span>
      </div>
      <p className="mt-0.5 truncate text-sm font-bold tabular-nums text-white">{value}</p>
      {hint ? <p className="truncate text-[10px] text-white/60">{hint}</p> : null}
    </div>
  );
}

function CloudIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17.5 19a4.5 4.5 0 0 0 .5-8.97A6 6 0 0 0 6.2 11.1A3.5 3.5 0 0 0 6.5 19z" strokeLinecap="round" />
    </svg>
  );
}
