import { motion } from "framer-motion";
import { Droplets, Wind } from "lucide-react";
import { formatDateShort, formatNumber } from "../lib/format";
import { cn } from "../lib/utils";
import { conditionGradient, weatherIcon } from "./WeatherIcon";
import { Card, CardHeader } from "./ui";
import type { DailyAggregate, ForecastPoint } from "../types/weather";

export function ForecastCard({ days }: { days: DailyAggregate[] }) {
  if (days.length === 0) return null;

  const globalMin = Math.min(...days.map((d) => d.min));
  const globalMax = Math.max(...days.map((d) => d.max));
  const span = Math.max(1, globalMax - globalMin);

  return (
    <Card className="p-4 sm:p-5">
      <CardHeader
        title="5 kunlik prognoz"
        subtitle="OpenWeatherMap · 3 soatlik intervallar asosida kunlik agregatsiya"
        icon={<CalendarIcon />}
      />

      <div className="mt-4 space-y-2">
        {days.map((day, index) => {
          const left = ((day.min - globalMin) / span) * 100;
          const width = Math.max(6, ((day.max - day.min) / span) * 100);
          return (
            <motion.div
              key={day.dayKey}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05, duration: 0.35 }}
              className="group relative grid grid-cols-[62px_34px_1fr_auto] items-center gap-2.5 rounded-xl px-1.5 py-2 transition-colors hover:bg-white/50 sm:grid-cols-[92px_40px_1fr_auto] dark:hover:bg-white/5"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                  {index === 0 ? "Bugun" : day.label}
                </p>
                <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                  {day.dateLabel}
                </p>
              </div>

              <div className="grid place-items-center">
                {weatherIcon(day.conditionId, true, "h-6 w-6")}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="w-8 shrink-0 text-right text-[11px] font-semibold tabular-nums text-slate-400 dark:text-slate-500">
                    {Math.round(day.min)}°
                  </span>
                  <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/8">
                    <div
                      className={cn(
                        "absolute inset-y-0 rounded-full bg-gradient-to-r",
                        conditionGradient(day.conditionId, true),
                      )}
                      style={{ left: `${left}%`, width: `${width}%` }}
                    />
                  </div>
                  <span className="w-8 shrink-0 text-[11px] font-bold tabular-nums text-slate-700 dark:text-slate-200">
                    {Math.round(day.max)}°
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2.5 text-[10px] text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-0.5">
                    <Droplets className="h-2.5 w-2.5" />
                    {day.avgHumidity}%
                  </span>
                  <span className="inline-flex items-center gap-0.5">
                    <Wind className="h-2.5 w-2.5" />
                    {formatNumber(day.avgWind)} m/s
                  </span>
                  <span className={cn("font-medium", day.avgPop > 50 ? "text-blue-500 dark:text-blue-300" : "")}>
                    {day.totalPrecip > 0
                      ? `${formatNumber(day.totalPrecip)} mm`
                      : `${day.avgPop}% ehtimol`}
                  </span>
                </div>
              </div>

              <span className="hidden rounded-lg bg-slate-900/5 px-2 py-1 text-[10px] font-semibold capitalize text-slate-600 sm:block dark:bg-white/8 dark:text-slate-300">
                {day.condition.description}
              </span>
            </motion.div>
          );
        })}
      </div>

      <p className="mt-3 text-[10px] leading-relaxed text-slate-400 dark:text-slate-500">
        Harorat chizig'i butun davr bo'yicha nisbiy shkala. Kunlik qiymatlar 3 soatlik prognoz
        nuqtalari asosida hisoblangan.
      </p>
    </Card>
  );
}

/** 24 soatlik gorizontal lentа */
export function HourlyStrip({ points }: { points: ForecastPoint[] }) {
  const slice = points.slice(0, 12);
  if (slice.length === 0) return null;

  return (
    <Card className="p-4 sm:p-5">
      <CardHeader
        title="Soatlik dinamika"
        subtitle="Keyingi 36 soat · 3 soatlik qadam"
        icon={<ClockIcon />}
      />
      <div className="no-scrollbar -mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {slice.map((point, index) => {
          const hour = new Date(point.dt * 1000).getHours();
          return (
            <motion.div
              key={point.dt}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03, duration: 0.3 }}
              className={cn(
                "flex min-w-[74px] shrink-0 flex-col items-center gap-1.5 rounded-2xl border px-2 py-3 transition-colors",
                index === 0
                  ? "border-brand-400/50 bg-brand-500/10 dark:border-brand-400/30 dark:bg-brand-500/10"
                  : "border-slate-200/70 bg-white/40 hover:border-brand-300/60 dark:border-white/6 dark:bg-white/[0.03]",
              )}
            >
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                {index === 0 ? "Hozir" : `${String(hour).padStart(2, "0")}:00`}
              </span>
              <span className="text-[9px] font-medium text-slate-400 dark:text-slate-500">
                {formatDateShort(point.dt)}
              </span>
              {weatherIcon(point.condition.id, point.isDay, "h-6 w-6")}
              <span className="font-display text-sm font-bold tabular-nums text-slate-800 dark:text-white">
                {Math.round(point.temp)}°
              </span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[9px] font-bold tabular-nums",
                  point.pop >= 60
                    ? "bg-blue-500/15 text-blue-600 dark:text-blue-300"
                    : point.pop >= 30
                      ? "bg-sky-500/12 text-sky-600 dark:text-sky-300"
                      : "bg-slate-500/10 text-slate-500 dark:text-slate-400",
                )}
              >
                {point.pop}%
              </span>
            </motion.div>
          );
        })}
      </div>
    </Card>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M8 3v4M16 3v4M3 10h18" strokeLinecap="round" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" strokeLinecap="round" />
    </svg>
  );
}
