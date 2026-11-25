import { type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../../lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("glass rounded-3xl", className)} {...props} />;
}

export function CardHeader({
  title,
  subtitle,
  icon,
  action,
  className,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-3", className)}>
      <div className="flex min-w-0 items-start gap-3">
        {icon ? (
          <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-500/10 text-brand-600 ring-1 ring-brand-500/15 dark:text-brand-300">
            {icon}
          </span>
        ) : null}
        <div className="min-w-0">
          <h2 className="font-display text-[15px] font-bold leading-tight tracking-tight text-slate-900 sm:text-base dark:text-white">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function StatTile({
  label,
  value,
  unit,
  hint,
  icon,
  tone = "default",
  className,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  hint?: ReactNode;
  icon?: ReactNode;
  tone?: "default" | "warm" | "cool" | "brand";
  className?: string;
}) {
  const tones: Record<string, string> = {
    default: "from-slate-500/8 to-slate-500/0 text-slate-600 dark:text-slate-300",
    warm: "from-orange-500/14 to-orange-500/0 text-orange-600 dark:text-orange-300",
    cool: "from-sky-500/14 to-sky-500/0 text-sky-600 dark:text-sky-300",
    brand: "from-brand-500/14 to-brand-500/0 text-brand-600 dark:text-brand-300",
  };

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white/50 p-3.5 transition-colors hover:border-brand-300/70 dark:border-white/6 dark:bg-white/[0.035] dark:hover:border-brand-400/30",
        className,
      )}
    >
      <div className={cn("pointer-events-none absolute inset-0 bg-gradient-to-br opacity-70", tones[tone])} />
      <div className="relative">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {label}
          </span>
          {icon ? <span className={cn("opacity-80", tones[tone].split(" ").slice(-2).join(" "))}>{icon}</span> : null}
        </div>
        <div className="mt-1.5 flex items-baseline gap-1">
          <span className="font-display text-xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
            {value}
          </span>
          {unit ? <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{unit}</span> : null}
        </div>
        {hint ? <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{hint}</p> : null}
      </div>
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "positive" | "negative" | "warn" | "brand";
  className?: string;
}) {
  const tones = {
    neutral: "bg-slate-500/10 text-slate-600 ring-slate-500/15 dark:text-slate-300",
    positive: "bg-emerald-500/12 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300",
    negative: "bg-rose-500/12 text-rose-700 ring-rose-500/20 dark:text-rose-300",
    warn: "bg-amber-500/14 text-amber-700 ring-amber-500/25 dark:text-amber-300",
    brand: "bg-brand-500/12 text-brand-700 ring-brand-500/20 dark:text-brand-300",
  } as const;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-xl", className)} />;
}
