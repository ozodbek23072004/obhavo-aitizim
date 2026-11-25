import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Snowflake,
  Sun,
  Wind,
} from "lucide-react";
import { cn } from "../lib/utils";

/** OpenWeatherMap condition id → lucide ikonka */
export function weatherIcon(
  conditionId: number,
  isDay: boolean,
  className?: string,
): React.ReactNode {
  const base = cn("shrink-0", className);

  if (conditionId >= 200 && conditionId < 300) {
    return <CloudLightning className={cn(base, "text-violet-400")} />;
  }
  if (conditionId >= 300 && conditionId < 400) {
    return <CloudDrizzle className={cn(base, "text-sky-400")} />;
  }
  if (conditionId >= 500 && conditionId < 600) {
    if (conditionId >= 502) return <CloudRain className={cn(base, "text-blue-400")} />;
    return <CloudDrizzle className={cn(base, "text-sky-400")} />;
  }
  if (conditionId >= 600 && conditionId < 700) {
    return <CloudSnow className={cn(base, "text-cyan-300")} />;
  }
  if (conditionId === 611 || conditionId === 612 || conditionId === 613) {
    return <Snowflake className={cn(base, "text-cyan-300")} />;
  }
  if (conditionId >= 700 && conditionId < 800) {
    return <CloudFog className={cn(base, "text-slate-400")} />;
  }
  if (conditionId === 800) {
    return isDay ? (
      <Sun className={cn(base, "text-amber-400")} />
    ) : (
      <Moon className={cn(base, "text-indigo-300")} />
    );
  }
  if (conditionId === 801 || conditionId === 802) {
    return isDay ? (
      <CloudSun className={cn(base, "text-amber-300")} />
    ) : (
      <Cloud className={cn(base, "text-slate-300")} />
    );
  }
  if (conditionId >= 803) {
    return <Cloud className={cn(base, "text-slate-400")} />;
  }
  if (conditionId >= 900) {
    return <Wind className={cn(base, "text-teal-400")} />;
  }
  return isDay ? <Sun className={cn(base, "text-amber-400")} /> : <Moon className={cn(base, "text-indigo-300")} />;
}

/** Kichik ob-havo ikonkasi (konteks uchun) */
export function WeatherGlyph({
  conditionId,
  isDay,
  size = 24,
  className,
}: {
  conditionId: number;
  isDay: boolean;
  size?: number;
  className?: string;
}) {
  return (
    <span style={{ width: size, height: size }} className={cn("inline-grid place-items-center", className)}>
      {weatherIcon(conditionId, isDay, "h-full w-full")}
    </span>
  );
}

/** Ob-havo holatiga mos gradient */
export function conditionGradient(conditionId: number, isDay: boolean): string {
  if (conditionId >= 200 && conditionId < 300)
    return "from-violet-600/90 via-indigo-700/80 to-slate-900/90";
  if (conditionId >= 300 && conditionId < 600)
    return isDay
      ? "from-sky-600/85 via-blue-700/80 to-slate-900/90"
      : "from-slate-700/90 via-blue-950/85 to-slate-950/95";
  if (conditionId >= 600 && conditionId < 700)
    return "from-cyan-500/75 via-sky-700/80 to-slate-900/90";
  if (conditionId >= 700 && conditionId < 800)
    return "from-slate-500/80 via-slate-700/80 to-slate-900/90";
  if (conditionId === 800)
    return isDay
      ? "from-amber-400/70 via-sky-500/70 to-indigo-700/85"
      : "from-indigo-800/85 via-slate-900/85 to-slate-950/95";
  return isDay
    ? "from-sky-500/75 via-blue-600/75 to-indigo-800/85"
    : "from-slate-700/85 via-indigo-950/85 to-slate-950/95";
}

export function conditionAccent(conditionId: number): string {
  if (conditionId >= 200 && conditionId < 300) return "violet";
  if (conditionId >= 300 && conditionId < 600) return "blue";
  if (conditionId >= 600 && conditionId < 700) return "cyan";
  if (conditionId >= 700 && conditionId < 800) return "slate";
  if (conditionId === 800) return "amber";
  return "sky";
}
