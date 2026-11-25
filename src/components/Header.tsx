import { motion } from "framer-motion";
import {
  CloudSun,
  Database,
  Moon,
  RefreshCw,
  Settings2,
  Sun,
  Wifi,
  WifiOff,
} from "lucide-react";
import { LocationCombobox } from "./LocationCombobox";
import { useTheme } from "./ThemeProvider";
import { Badge, Button } from "./ui";
import { cn } from "../lib/utils";
import { proxyEnabled } from "../services/weatherApi";
import type { ActiveLocation } from "../hooks/useWeather";
import type { FlatLocation } from "../data/uzbekistanRegions";
import type { LoadState } from "../hooks/useWeather";

export function Header({
  label,
  state,
  onSelect,
  onRefresh,
  onOpenSettings,
  isDemo,
  updatedAt,
}: {
  label: string;
  state: LoadState;
  onSelect: (location: FlatLocation) => void;
  onRefresh: () => void;
  onOpenSettings: () => void;
  isDemo: boolean;
  updatedAt?: number;
}) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/60 bg-[#f3f6fc]/80 backdrop-blur-xl dark:border-white/6 dark:bg-ink-900/80">
      <div className="mx-auto flex max-w-[1500px] flex-col gap-3 px-3 py-3 sm:px-5 lg:flex-row lg:items-center lg:justify-between lg:py-3.5">
        <div className="flex items-center justify-between gap-3 lg:justify-start">
          <div className="flex items-center gap-2.5">
            <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 via-brand-600 to-accent-500 text-white shadow-lg shadow-brand-600/30">
              <CloudSun className="h-5 w-5" />
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#f3f6fc] bg-emerald-400 dark:border-ink-900" />
            </span>
            <div className="min-w-0">
              <h1 className="font-display text-[15px] font-extrabold leading-tight tracking-tight text-slate-900 sm:text-base dark:text-white">
                Meteo<span className="text-gradient">Analytics</span>
              </h1>
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                O'zbekiston · meteorologik tahlil
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 lg:hidden">
            <Button variant="ghost" size="icon-sm" onClick={toggleTheme} aria-label="Tema">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            {!proxyEnabled ? (
              <Button variant="ghost" size="icon-sm" onClick={onOpenSettings} aria-label="Sozlamalar">
                <Settings2 className="h-4 w-4" />
              </Button>
            ) : null}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <LocationCombobox
            value={label}
            onSelect={onSelect}
            className="min-w-0 flex-1 lg:w-[300px] lg:flex-none"
            compact
          />
          <Button
            variant="outline"
            size="icon-sm"
            onClick={onRefresh}
            aria-label="Yangilash"
            className="shrink-0"
          >
            <RefreshCw className={cn("h-4 w-4", state === "loading" && "animate-spin")} />
          </Button>
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          <StatusPill state={state} isDemo={isDemo} updatedAt={updatedAt} />
          <Button variant="ghost" size="icon-sm" onClick={toggleTheme} aria-label="Tema">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          {!proxyEnabled ? (
            <Button variant="outline" size="sm" onClick={onOpenSettings}>
              <Settings2 className="h-3.5 w-3.5" />
              API kalit
            </Button>
          ) : null}
        </div>
      </div>
    </header>
  );
}

function StatusPill({
  state,
  isDemo,
  updatedAt,
}: {
  state: LoadState;
  isDemo: boolean;
  updatedAt?: number;
}) {
  if (isDemo) {
    return (
      <Badge tone="warn" className="whitespace-nowrap">
        <Database className="h-3 w-3" /> Demo rejim
      </Badge>
    );
  }
  if (state === "error") {
    return (
      <Badge tone="negative" className="whitespace-nowrap">
        <WifiOff className="h-3 w-3" /> Uzilish
      </Badge>
    );
  }
  if (state === "locating") {
    return (
      <Badge tone="brand" className="whitespace-nowrap">
        <motion.span
          className="inline-block h-2 w-2 rounded-full bg-brand-500"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.4, repeat: Infinity }}
        />
        Joylashuv aniqlanmoqda
      </Badge>
    );
  }
  return (
    <Badge tone="positive" className="whitespace-nowrap">
      <Wifi className="h-3 w-3" />
      {state === "loading"
        ? "Yuklanmoqda…"
        : updatedAt
          ? `Yangilandi ${new Date(updatedAt).toLocaleTimeString("uz-UZ", {
              hour: "2-digit",
              minute: "2-digit",
            })}`
          : "Live"}
    </Badge>
  );
}

export type { ActiveLocation };
