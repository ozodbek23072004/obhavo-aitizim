import { motion } from "framer-motion";
import { AlertTriangle, Compass, Layers, MapPin, Navigation, RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";
import { CurrentWeatherCard } from "./components/CurrentWeatherCard";
import { ForecastCard, HourlyStrip } from "./components/ForecastCard";
import { Header } from "./components/Header";
import { SettingsModal } from "./components/SettingsModal";
import { WeatherAnalytics } from "./components/WeatherAnalytics";
import { WeatherMap } from "./components/WeatherMap";
import { Badge, Button, Card, CardHeader, Skeleton } from "./components/ui";
import { REGION_COUNT, DISTRICT_COUNT } from "./data/uzbekistanRegions";
import { useWeather } from "./hooks/useWeather";
import { analyzeForecast } from "./services/analytics";
import { cn } from "./lib/utils";

export default function App() {
  const weather = useWeather();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mapExpanded, setMapExpanded] = useState(true);

  const analysis = useMemo(() => {
    if (!weather.bundle) return null;
    return analyzeForecast(weather.bundle.forecast.points, weather.label || "hudud");
  }, [weather.bundle, weather.label]);

  const loading = weather.state === "loading" || weather.state === "locating";
  const showContent = Boolean(weather.bundle && analysis);

  return (
    <div className="min-h-dvh">
      <BackgroundDecor />

      <Header
        label={weather.label}
        state={weather.state}
        onSelect={weather.selectDistrict}
        onRefresh={weather.refresh}
        onOpenSettings={() => setSettingsOpen(true)}
        isDemo={weather.isDemo}
        updatedAt={weather.bundle?.fetchedAt}
      />

      <main className="mx-auto w-full max-w-[1500px] px-3 pb-12 pt-3 sm:px-5 sm:pt-4">
        {weather.state === "error" && weather.error ? (
          <ErrorBanner
            message={weather.error}
            onRetry={weather.refresh}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        ) : null}

        {weather.isDemo && weather.state === "ready" ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-3 flex flex-wrap items-center gap-2 rounded-2xl border border-amber-300/60 bg-amber-400/10 px-3 py-2.5 text-[11px] text-amber-800 dark:border-amber-400/25 dark:text-amber-200"
          >
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span className="flex-1">
              <b>Demo rejim:</b> API kaliti o'rnatilmagan, shuning uchun namunaviy (simulyatsiya
              qilingan) ma'lumotlar ko'rsatilmoqda. Real ma'lumot uchun kalitni kiriting.
            </span>
            <Button size="sm" variant="outline" onClick={() => setSettingsOpen(true)}>
              Kalit kiritish
            </Button>
          </motion.div>
        ) : null}

        <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_400px]">
          {/* Chap ustun */}
          <div className="min-w-0 space-y-3">
            {loading && !weather.bundle ? (
              <HeroSkeleton />
            ) : weather.bundle ? (
              <CurrentWeatherCard
                current={weather.bundle.current}
                uvIndex={weather.bundle.uvIndex}
                uvEstimated={weather.bundle.uvEstimated}
                air={weather.bundle.air}
                locationLabel={weather.label}
                isDemo={weather.isDemo}
              />
            ) : (
              <EmptyState onOpenSettings={() => setSettingsOpen(true)} />
            )}

            {loading && !weather.bundle ? (
              <Skeleton className="h-[190px] w-full rounded-3xl" />
            ) : weather.bundle ? (
              <HourlyStrip points={weather.bundle.forecast.points} />
            ) : null}

            {showContent && analysis ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
              >
                <WeatherAnalytics analysis={analysis} />
              </motion.div>
            ) : loading ? (
              <AnalyticsSkeleton />
            ) : null}
          </div>

          {/* O'ng ustun */}
          <aside className="min-w-0 space-y-3">
            <Card className="overflow-hidden p-3 sm:p-4">
              <CardHeader
                title="Interaktiv xarita"
                subtitle="Istalgan nuqtani bosing — o'sha yerning ob-havosi yuklanadi"
                icon={<Layers className="h-4 w-4" />}
                action={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setMapExpanded((v) => !v)}
                    aria-label="Xaritani yig'ish"
                  >
                    <MapPin className={cn("h-4 w-4 transition-transform", mapExpanded && "text-brand-500")} />
                  </Button>
                }
              />

              <motion.div
                initial={false}
                animate={{
                  height: mapExpanded ? "auto" : 0,
                  opacity: mapExpanded ? 1 : 0,
                  marginTop: mapExpanded ? 12 : 0,
                }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                {weather.location ? (
                  <WeatherMap
                    point={{
                      lat: weather.location.lat,
                      lon: weather.location.lon,
                    }}
                    onPick={weather.pickOnMap}
                    onLocate={weather.detect}
                    height="h-[300px] sm:h-[340px]"
                    selectedLabel={weather.label}
                  />
                ) : (
                  <Skeleton className="h-[300px] w-full rounded-2xl" />
                )}
              </motion.div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <Badge tone="brand">
                  <Navigation className="h-3 w-3" />
                  {weather.location?.source === "geolocation"
                    ? "GPS orqali"
                    : weather.location?.source === "ip"
                      ? "IP orqali"
                      : weather.location?.source === "map"
                        ? "Xaritadan"
                        : weather.location?.source === "search"
                          ? "Qidiruvdan"
                          : "Standart"}
                </Badge>
                <Badge tone="neutral">
                  <Compass className="h-3 w-3" />
                  {weather.location
                    ? `${weather.location.lat.toFixed(3)}, ${weather.location.lon.toFixed(3)}`
                    : "—"}
                </Badge>
                <Badge tone="neutral">
                  {REGION_COUNT} hudud · {DISTRICT_COUNT} tuman
                </Badge>
              </div>
            </Card>

            {showContent && analysis ? (
              <>
                <ForecastCard days={analysis.daily} />

                <Card className="p-4 sm:p-5">
                  <CardHeader
                    title="Tezkor ko'rsatkichlar"
                    subtitle="Tanlangan hudud uchun qisqa xulosa"
                    icon={<RefreshCw className="h-4 w-4" />}
                  />
                  <dl className="mt-3 divide-y divide-slate-200/70 text-[11px] dark:divide-white/6">
                    <QuickRow label="O'rtacha harorat" value={`${analysis.summary.tempAvg}°C`} />
                    <QuickRow label="Harorat oralig'i" value={`${Math.round(analysis.summary.tempMin)}° … ${Math.round(analysis.summary.tempMax)}°`} />
                    <QuickRow label="O'rtacha namlik" value={`${analysis.summary.humidityAvg}%`} />
                    <QuickRow label="Yog'ish ehtimoli" value={`${analysis.summary.precipChanceAvg}%`} />
                    <QuickRow label="Jami yog'in" value={`${analysis.summary.precipTotal} mm`} />
                    <QuickRow label="O'rtacha shamol" value={`${analysis.summary.windAvg} m/s`} />
                    <QuickRow
                      label="Eng kuchli bog'liqlik"
                      value={
                        analysis.correlations[0]
                          ? `${analysis.correlations[0].a.slice(0, 9)}↔${analysis.correlations[0].b.slice(0, 9)} (${analysis.correlations[0].r})`
                          : "—"
                      }
                    />
                  </dl>
                </Card>
              </>
            ) : null}
          </aside>
        </div>

        <footer className="mt-8 flex flex-col items-center gap-2 border-t border-slate-200/70 pt-5 text-center text-[10px] text-slate-400 sm:flex-row sm:justify-between sm:text-left dark:border-white/6 dark:text-slate-500">
          <p>
            MeteoAnalytics UZ — React + TypeScript + Tailwind CSS · OpenWeatherMap ma'lumotlari
            asosida.
          </p>
          <p>
            Xarita: OpenStreetMap / Esri ArcGIS · Korrelyatsiya: Pirsan koeffitsienti ·{" "}
            {new Date().getFullYear()}
          </p>
        </footer>
      </main>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onKeySaved={() => {
          weather.notifyKeyChanged();
        }}
      />
    </div>
  );
}

function QuickRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2 py-1.5">
      <dt className="text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="text-right font-semibold tabular-nums text-slate-800 dark:text-slate-100">
        {value}
      </dd>
    </div>
  );
}

function ErrorBanner({
  message,
  onRetry,
  onOpenSettings,
}: {
  message: string;
  onRetry: () => void;
  onOpenSettings: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-3 flex flex-wrap items-center gap-2 rounded-2xl border border-rose-300/60 bg-rose-500/10 px-3 py-2.5 text-[11px] text-rose-700 dark:border-rose-400/25 dark:text-rose-200"
    >
      <AlertTriangle className="h-4 w-4 shrink-0" />
      <span className="flex-1">{message}</span>
      <div className="flex gap-1.5">
        <Button size="sm" variant="outline" onClick={onOpenSettings}>
          Sozlamalar
        </Button>
        <Button size="sm" variant="secondary" onClick={onRetry}>
          <RefreshCw className="h-3 w-3" />
          Qayta
        </Button>
      </div>
    </motion.div>
  );
}

function HeroSkeleton() {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200/60 bg-gradient-to-br from-slate-200/70 via-slate-300/50 to-slate-200/60 p-5 dark:border-white/8 dark:from-ink-800 dark:via-ink-850 dark:to-ink-800">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-3 w-36" />
        </div>
        <Skeleton className="h-16 w-16 rounded-2xl" />
      </div>
      <div className="mt-6 flex gap-4">
        <Skeleton className="h-10 w-28" />
        <Skeleton className="h-10 w-24" />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} className="h-12 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

function AnalyticsSkeleton() {
  return (
    <div className="grid gap-3 xl:grid-cols-2">
      {Array.from({ length: 4 }).map((_, index) => (
        <Card key={index} className="p-4 sm:p-5">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="mt-2 h-3 w-56" />
          <Skeleton className="mt-4 h-[220px] w-full rounded-xl" />
        </Card>
      ))}
    </div>
  );
}

function EmptyState({ onOpenSettings }: { onOpenSettings: () => void }) {
  return (
    <Card className="grid place-items-center p-10 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-500/10 text-brand-500">
        <MapPin className="h-6 w-6" />
      </div>
      <h3 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
        Hudud tanlanmagan
      </h3>
      <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
        Qidiruvdan viloyat/tumanni tanlang yoki xaritada nuqtani bosing. API kalitini kiritib real
        ma'lumotlarni yuklashingiz mumkin.
      </p>
      <Button className="mt-4" onClick={onOpenSettings}>
        API kalitini kiritish
      </Button>
    </Card>
  );
}

function BackgroundDecor() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -left-40 -top-40 h-[420px] w-[420px] rounded-full bg-brand-400/20 blur-[120px] dark:bg-brand-600/20" />
      <div className="absolute -right-32 top-1/3 h-[380px] w-[380px] rounded-full bg-accent-400/15 blur-[120px] dark:bg-accent-500/12" />
      <div className="absolute bottom-0 left-1/3 h-[320px] w-[320px] rounded-full bg-violet-400/12 blur-[120px] dark:bg-violet-500/12" />
    </div>
  );
}
