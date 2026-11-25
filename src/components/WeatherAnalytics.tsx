import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Brain,
  CheckCircle2,
  Database,
  Gauge,
  LineChart as LineChartIcon,
  Minus,
  ScatterChart as ScatterIcon,
  Sigma,
  Sparkles,
  Table2,
  Thermometer,
  TrendingUp,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { formatFullDate, formatNumber } from "../lib/format";
import { cn } from "../lib/utils";
import { regressionLine } from "../services/analytics";
import { Badge, Card, CardHeader, StatTile } from "./ui";
import type { AnalysisResult, CorrelationEntry, Insight } from "../types/weather";

const AXIS = {
  stroke: "currentColor",
  fontSize: 10,
  tickLine: false,
  axisLine: false,
} as const;

function useChartColors() {
  // Tailwind currentColor orqali tema bilan moslashadi
  return useMemo(
    () => ({
      grid: "rgba(148,163,184,0.18)",
      brand: "#1f8bff",
      accent: "#06b6d4",
      warm: "#f97316",
      humidity: "#38bdf8",
      precip: "#6366f1",
      violet: "#a78bfa",
      emerald: "#10b981",
      rose: "#f43f5e",
      amber: "#f59e0b",
    }),
    [],
  );
}

const tooltipStyle = {
  contentStyle: {
    borderRadius: 12,
    border: "1px solid rgba(148,163,184,0.25)",
    background: "rgba(9,14,28,0.94)",
    color: "#e2e8f0",
    fontSize: 11,
    padding: "8px 10px",
    boxShadow: "0 18px 40px -22px rgba(0,0,0,0.8)",
  },
  labelStyle: { color: "#94a3b8", fontSize: 10, marginBottom: 2 },
  itemStyle: { fontSize: 11 },
} as const;

/** Recharts formatter uchun tipli yordamchi */
const asNumber = (value: unknown): number =>
  typeof value === "number" ? value : Number(value) || 0;

const tempFormatter = (value: unknown, name: unknown): [string, string] => [
  `${formatNumber(asNumber(value))}°C`,
  String(name) === "temp" ? "Harorat" : String(name) === "feelsLike" ? "Sezilishi" : "Trend",
];

const scatterFormatter = (value: unknown, name: unknown): [string, string] => [
  String(name) === "Harorat" ? `${asNumber(value)}°C` : `${asNumber(value)}%`,
  String(name),
];

const precipFormatter = (value: unknown, name: unknown): [string, string] => [
  String(name) === "Yog'in (mm)" ? `${formatNumber(asNumber(value))} mm` : `${asNumber(value)}%`,
  String(name),
];

/* ------------------------------------------------------------------ */
/*  1. Dataset umumiy tahlili                                          */
/* ------------------------------------------------------------------ */

function DatasetOverview({ analysis }: { analysis: AnalysisResult }) {
  const { summary } = analysis;
  const nullRatio = summary.records + summary.droppedRows > 0
    ? (summary.droppedRows / (summary.records + summary.droppedRows)) * 100
    : 0;

  return (
    <Card className="p-4 sm:p-5">
      <CardHeader
        title="1 · Dataset umumiy tahlili"
        subtitle="Xom prognoz ma'lumotlarini tozalash, validatsiya va tavsifiy statistika"
        icon={<Database className="h-4 w-4" />}
        action={<Badge tone="brand">{summary.records} yozuv</Badge>}
      />

      <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
        <StatTile
          label="Yozuvlar soni"
          value={summary.records}
          unit="qator"
          hint={`${summary.daysCovered} kun qamrab olingan`}
          icon={<Table2 className="h-3.5 w-3.5" />}
          tone="brand"
        />
        <StatTile
          label="Harorat (min–max)"
          value={`${Math.round(summary.tempMin)}…${Math.round(summary.tempMax)}`}
          unit="°C"
          hint={`o'rtacha ${formatNumber(summary.tempAvg)}°C`}
          icon={<Thermometer className="h-3.5 w-3.5" />}
          tone="warm"
        />
        <StatTile
          label="O'rtacha namlik"
          value={summary.humidityAvg}
          unit="%"
          hint={`${summary.humidityMin}% – ${summary.humidityMax}% oralig'i`}
          icon={<Gauge className="h-3.5 w-3.5" />}
          tone="cool"
        />
        <StatTile
          label="Yog'ish ehtimoli"
          value={summary.precipChanceAvg}
          unit="%"
          hint={`jami ${formatNumber(summary.precipTotal)} mm`}
          icon={<BarChart3 className="h-3.5 w-3.5" />}
          tone="cool"
        />
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <QualityRow
          label="Bo'sh qiymatlar"
          value={summary.filledValues}
          detail={summary.filledValues === 0 ? "topilmadi" : "o'rtacha bilan to'ldirildi"}
          ok={summary.filledValues === 0}
        />
        <QualityRow
          label="Yaroqsiz qatorlar"
          value={summary.droppedRows}
          detail={summary.droppedRows === 0 ? "barchasi valid" : `namunaning ${nullRatio.toFixed(1)}%`}
          ok={summary.droppedRows === 0}
        />
        <QualityRow
          label="O'rtacha bosim / shamol"
          value={`${summary.pressureAvg} hPa`}
          detail={`${formatNumber(summary.windAvg)} m/s shamol`}
          ok
        />
      </div>
    </Card>
  );
}

function QualityRow({
  label,
  value,
  detail,
  ok,
}: {
  label: string;
  value: number | string;
  detail: string;
  ok: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/70 bg-white/40 px-3 py-2 dark:border-white/6 dark:bg-white/[0.03]">
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300">{label}</p>
        <p className="truncate text-[10px] text-slate-400 dark:text-slate-500">{detail}</p>
      </div>
      <span className="flex items-center gap-1 text-sm font-bold tabular-nums text-slate-800 dark:text-white">
        {ok ? (
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
        ) : (
          <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
        )}
        {value}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  2. Harorat dinamikasi                                             */
/* ------------------------------------------------------------------ */

function TemperatureDynamics({ analysis }: { analysis: AnalysisResult }) {
  const colors = useChartColors();
  const data = useMemo(
    () =>
      analysis.rows.map((row, index) => {
        const date = new Date(row.dt * 1000);
        return {
          ...row,
          index,
          axisLabel: `${date.getDate()} · ${String(date.getHours()).padStart(2, "0")}:00`,
          trend: analysis.tempRegression.slope * index + analysis.tempRegression.intercept,
        };
      }),
    [analysis],
  );

  return (
    <Card className="p-4 sm:p-5">
      <CardHeader
        title="2 · Harorat o'zgarishi dinamikasi"
        subtitle="3 soatlik qadamda harorat, sezilish harorati va chiziqli trend"
        icon={<LineChartIcon className="h-4 w-4" />}
        action={
          <Badge tone={analysis.tempRegression.perDay >= 0 ? "positive" : "negative"}>
            {analysis.tempRegression.perDay >= 0 ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {analysis.tempRegression.perDay >= 0 ? "+" : ""}
            {analysis.tempRegression.perDay.toFixed(2)} °C/kun
          </Badge>
        }
      />

      <div className="mt-4 h-[260px] w-full text-slate-400">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 6, left: -22, bottom: 0 }}>
            <defs>
              <linearGradient id="tempFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colors.warm} stopOpacity={0.32} />
                <stop offset="100%" stopColor={colors.warm} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="axisLabel"
              {...AXIS}
              interval={9}
              tickMargin={8}
              tick={{ fill: "currentColor", fontSize: 10 }}
            />
            <YAxis
              {...AXIS}
              tick={{ fill: "currentColor", fontSize: 10 }}
              unit="°"
              width={44}
              interval="preserveStartEnd"
              allowDecimals={false}
            />
            <Tooltip
              {...tooltipStyle}
              formatter={tempFormatter}
              labelFormatter={(_label, payload) =>
                payload?.[0]?.payload ? formatFullDate(payload[0].payload.dt) : ""
              }
            />
            <Line
              type="monotone"
              dataKey="temp"
              stroke={colors.warm}
              strokeWidth={2.4}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0 }}
              fill="url(#tempFill)"
            />
            <Line
              type="monotone"
              dataKey="feelsLike"
              stroke={colors.violet}
              strokeWidth={1.4}
              strokeDasharray="4 3"
              dot={false}
            />
            <Line
              type="linear"
              dataKey="trend"
              stroke={colors.accent}
              strokeWidth={1.8}
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-[10px] text-slate-500 dark:text-slate-400">
        <LegendDot color={colors.warm} label="Harorat" />
        <LegendDot color={colors.violet} label="Sezilish harorati" dashed />
        <LegendDot color={colors.accent} label="Chiziqli trend" />
        <span className="ml-auto">
          R² = {analysis.tempRegression.r2.toFixed(2)} · qiyalik{" "}
          {analysis.tempRegression.slope.toFixed(3)} °C/qadam
        </span>
      </div>
    </Card>
  );
}

function LegendDot({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className="inline-block h-0.5 w-4 rounded"
        style={{
          background: dashed
            ? `repeating-linear-gradient(90deg, ${color} 0 4px, transparent 4px 7px)`
            : color,
        }}
      />
      {label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  3. Harorat va namlik scatter                                      */
/* ------------------------------------------------------------------ */

function TempHumidityScatter({ analysis }: { analysis: AnalysisResult }) {
  const colors = useChartColors();
  const entry = analysis.correlations.find(
    (c) => (c.a === "Harorat" && c.b === "Namlik") || (c.a === "Namlik" && c.b === "Harorat"),
  );

  const grouped = useMemo(() => {
    const map = new Map<string, { x: number; y: number; pop: number; count: number }>();
    for (const row of analysis.rows) {
      const key = `${Math.round(row.temp)}|${Math.round(row.humidity / 5) * 5}`;
      const existing = map.get(key);
      if (existing) existing.count += 1;
      else
        map.set(key, {
          x: Math.round(row.temp * 10) / 10,
          y: Math.round(row.humidity),
          pop: row.pop,
          count: 1,
        });
    }
    return Array.from(map.values());
  }, [analysis]);

  const line = useMemo(
    () => regressionLine(analysis.rows.map((r) => r.temp), analysis.rows.map((r) => r.humidity)),
    [analysis],
  );

  return (
    <Card className="p-4 sm:p-5">
      <CardHeader
        title="3 · Harorat va namlik bog'liqligi"
        subtitle="Scatter + eng kichik kvadratlar regressiyasi"
        icon={<ScatterIcon className="h-4 w-4" />}
        action={
          entry ? (
            <Badge tone={entry.r < 0 ? "negative" : entry.r > 0 ? "positive" : "neutral"}>
              r = {entry.r.toFixed(2)}
            </Badge>
          ) : null
        }
      />

      <div className="mt-4 h-[250px] w-full text-slate-400">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 8, right: 12, left: 0, bottom: 2 }}>
            <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" />
            <XAxis
              type="number"
              dataKey="x"
              name="Harorat"
              unit="°C"
              domain={["dataMin - 2", "dataMax + 2"]}
              {...AXIS}
              tick={{ fill: "currentColor", fontSize: 10 }}
            />
            <YAxis
              type="number"
              dataKey="y"
              name="Namlik"
              domain={[0, 100]}
              ticks={[0, 20, 40, 60, 80, 100]}
              {...AXIS}
              tick={{ fill: "currentColor", fontSize: 10 }}
              width={34}
            />
            <ZAxis type="number" dataKey="count" range={[40, 190]} />
            <Tooltip
              {...tooltipStyle}
              cursor={{ strokeDasharray: "3 3", stroke: "rgba(148,163,184,0.35)" }}
              formatter={scatterFormatter}
            />
            <Scatter
              name="Kuzatuvlar"
              data={grouped}
              fill={colors.brand}
              fillOpacity={0.55}
              stroke={colors.brand}
              strokeOpacity={0.8}
            />
            <Scatter
              name="Regressiya"
              data={line}
              fill="transparent"
              line={{ stroke: colors.rose, strokeWidth: 2 }}
              shape={() => <g />}
              legendType="none"
            />
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 rounded-xl border border-slate-200/70 bg-slate-500/[0.04] p-3 dark:border-white/6">
        <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
          {entry ? (
            <>
              <b className="text-slate-800 dark:text-white">
                r = {entry.r.toFixed(2)} ({entry.strength}, {entry.direction === "negative" ? "teskari" : "to'g'ri"})
              </b>
              {" — "}
              {entry.r < 0
                ? `harorat oshgan sari namlik pasayadi. Har 1°C uchun namlik ~${Math.abs(
                    entry.r * 3.4,
                  ).toFixed(1)}% ga kamayish tendensiyasi kuzatiladi.`
                : entry.r > 0
                  ? "harorat bilan namlik birgalikda ortadi — nam havo massalari ta'siri ehtimoli yuqori."
                  : "chiziqli bog'liqlik juda zaif, harorat namlikni yakka o'zi izohlamaydi."}
              {" "}p = {entry.p} (n = {entry.n}).
            </>
          ) : (
            "Korrelyatsiyani hisoblash uchun yetarli ma'lumot yo'q."
          )}
        </p>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/*  4. Yog'ingarchilik tahlili                                        */
/* ------------------------------------------------------------------ */

function PrecipitationAnalysis({ analysis }: { analysis: AnalysisResult }) {
  const colors = useChartColors();
  const data = useMemo(
    () =>
      analysis.daily.map((day) => ({
        label: day.label,
        dateLabel: day.dateLabel,
        precip: day.totalPrecip,
        pop: day.avgPop,
        humidity: day.avgHumidity,
      })),
    [analysis],
  );

  return (
    <Card className="p-4 sm:p-5">
      <CardHeader
        title="4 · Yog'ingarchilik tahlili"
        subtitle="Kunlik jami yog'in (mm) va o'rtacha yog'ish ehtimoli (%)"
        icon={<BarChart3 className="h-4 w-4" />}
        action={
          <Badge tone="brand">
            jami {formatNumber(analysis.summary.precipTotal)} mm
          </Badge>
        }
      />

      <div className="mt-4 h-[250px] w-full text-slate-400">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 6, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" {...AXIS} tick={{ fill: "currentColor", fontSize: 10 }} />
            <YAxis
              yAxisId="left"
              {...AXIS}
              tick={{ fill: "currentColor", fontSize: 10 }}
              width={32}
              allowDecimals={false}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              {...AXIS}
              tick={{ fill: "currentColor", fontSize: 10 }}
              width={34}
            />
            <Tooltip {...tooltipStyle} formatter={precipFormatter} />
            <Bar
              yAxisId="left"
              dataKey="precip"
              name="Yog'in (mm)"
              radius={[6, 6, 0, 0]}
              maxBarSize={44}
            >
              {data.map((entry, index) => (
                <Cell
                  key={index}
                  fill={entry.precip > 0 ? colors.precip : "rgba(148,163,184,0.22)"}
                  fillOpacity={entry.precip > 0 ? 0.9 : 1}
                />
              ))}
            </Bar>
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="pop"
              name="Ehtimol (%)"
              stroke={colors.accent}
              strokeWidth={2}
              dot={{ r: 3, strokeWidth: 0, fill: colors.accent }}
            />
            <ReferenceLine yAxisId="left" y={0} stroke={colors.grid} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {analysis.daily.slice(0, 4).map((day) => (
          <div
            key={day.dayKey}
            className="rounded-xl border border-slate-200/70 bg-white/40 px-2.5 py-2 dark:border-white/6 dark:bg-white/[0.03]"
          >
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {day.label} · {day.dateLabel}
            </p>
            <p className="mt-0.5 text-sm font-bold tabular-nums text-slate-800 dark:text-white">
              {formatNumber(day.totalPrecip)} <span className="text-[10px] font-medium text-slate-400">mm</span>
            </p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">{day.avgPop}% ehtimol</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/*  5. Korrelyatsiya matritsasi                                       */
/* ------------------------------------------------------------------ */

function correlationColor(value: number): string {
  const v = Math.max(-1, Math.min(1, value));
  if (v > 0) {
    const alpha = 0.12 + v * 0.68;
    return `rgba(16,185,129,${alpha.toFixed(3)})`;
  }
  if (v < 0) {
    const alpha = 0.12 + Math.abs(v) * 0.68;
    return `rgba(244,63,94,${alpha.toFixed(3)})`;
  }
  return "rgba(148,163,184,0.14)";
}

function textOnColor(value: number): string {
  return Math.abs(value) > 0.55 ? "#ffffff" : "inherit";
}

function CorrelationMatrix({ analysis }: { analysis: AnalysisResult }) {
  const { labels, values } = analysis.matrix;
  const [hover, setHover] = useState<{ i: number; j: number } | null>(null);

  return (
    <Card className="p-4 sm:p-5">
      <CardHeader
        title="5 · Korrelyatsiya matritsasi"
        subtitle="Pirsan koeffitsienti · −1 (qizil) → +1 (yashil)"
        icon={<Sigma className="h-4 w-4" />}
      />

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[520px] border-separate border-spacing-0.5 text-[11px]">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 bg-transparent p-1" />
              {labels.map((label) => (
                <th
                  key={label}
                  className="whitespace-nowrap p-1 text-center text-[9px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {values.map((row, i) => (
              <tr key={labels[i]}>
                <td className="sticky left-0 z-10 whitespace-nowrap bg-[#f3f6fc]/60 py-1 pr-2 text-right text-[10px] font-semibold text-slate-600 backdrop-blur dark:bg-ink-900/60 dark:text-slate-300">
                  {labels[i]}
                </td>
                {row.map((value, j) => (
                  <td key={j} className="p-0.5">
                    <div
                      onMouseEnter={() => setHover({ i, j })}
                      onMouseLeave={() => setHover(null)}
                      className={cn(
                        "grid h-9 cursor-default place-items-center rounded-md font-bold tabular-nums transition-transform",
                        hover?.i === i && hover?.j === j ? "scale-105 ring-2 ring-brand-400/60" : "",
                        i === j ? "opacity-60" : "",
                      )}
                      style={{
                        background: i === j ? "rgba(148,163,184,0.10)" : correlationColor(value),
                        color: i === j ? undefined : textOnColor(value),
                      }}
                      title={`${labels[i]} ↔ ${labels[j]}: r = ${value}`}
                    >
                      {value.toFixed(2)}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400">
          <span>−1</span>
          <div className="h-2 w-28 rounded-full bg-gradient-to-r from-rose-500 via-slate-300/40 to-emerald-500 dark:via-slate-600/40" />
          <span>+1</span>
        </div>
        <p className="text-[10px] text-slate-400 dark:text-slate-500">
          Diagonaldan yuqori uchburchak dublikat juftliklar (simmetrik)
        </p>
      </div>

      <div className="mt-3 space-y-1.5">
        {analysis.correlations.slice(0, 5).map((entry) => (
          <CorrelationRow key={`${entry.a}-${entry.b}`} entry={entry} />
        ))}
      </div>
    </Card>
  );
}

function CorrelationRow({ entry }: { entry: CorrelationEntry }) {
  const width = Math.abs(entry.r) * 100;
  const positive = entry.r > 0;
  return (
    <div className="flex items-center gap-2 text-[11px]">
      <span className="w-[128px] shrink-0 truncate text-slate-600 dark:text-slate-300">
        {entry.a} ↔ {entry.b}
      </span>
      <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200/70 dark:bg-white/8">
        <div
          className={cn(
            "absolute inset-y-0 rounded-full",
            positive ? "left-1/2 bg-emerald-500" : "right-1/2 bg-rose-500",
          )}
          style={{ width: `${width / 2}%` }}
        />
        <div className="absolute inset-y-0 left-1/2 w-px bg-slate-400/50 dark:bg-white/20" />
      </div>
      <span
        className={cn(
          "w-11 shrink-0 text-right font-bold tabular-nums",
          positive ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400",
        )}
      >
        {entry.r > 0 ? "+" : ""}
        {entry.r.toFixed(2)}
      </span>
      <span className="hidden w-16 shrink-0 text-[10px] text-slate-400 sm:block dark:text-slate-500">
        {entry.strength}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  6. Avtomatik xulosalar                                            */
/* ------------------------------------------------------------------ */

const toneStyles: Record<Insight["tone"], string> = {
  positive: "border-emerald-300/50 bg-emerald-500/[0.07] dark:border-emerald-400/20",
  negative: "border-rose-300/50 bg-rose-500/[0.07] dark:border-rose-400/20",
  neutral: "border-slate-200/80 bg-white/40 dark:border-white/8 dark:bg-white/[0.03]",
};

const toneIcon: Record<Insight["tone"], React.ReactNode> = {
  positive: <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />,
  negative: <ArrowDownRight className="h-3.5 w-3.5 text-rose-500" />,
  neutral: <Activity className="h-3.5 w-3.5 text-brand-500" />,
};

function AutoInsights({ analysis }: { analysis: AnalysisResult }) {
  return (
    <Card className="p-4 sm:p-5">
      <CardHeader
        title="6 · Avtomatik ilmiy xulosa"
        subtitle="Korrelyatsiya va regressiya natijalaridan generatsiya qilingan izohlar"
        icon={<Brain className="h-4 w-4" />}
        action={
          <Badge tone="brand">
            <Sparkles className="h-3 w-3" />
            {analysis.insights.length} xulosa
          </Badge>
        }
      />

      <div className="mt-4 space-y-2">
        {analysis.insights.map((insight, index) => (
          <motion.article
            key={insight.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04, duration: 0.3 }}
            className={cn("rounded-xl border p-3", toneStyles[insight.tone])}
          >
            <div className="flex items-start justify-between gap-2">
              <h4 className="flex items-center gap-1.5 text-[12px] font-bold text-slate-800 dark:text-white">
                {toneIcon[insight.tone]}
                {insight.title}
              </h4>
              {insight.metric ? (
                <span className="shrink-0 rounded-md bg-slate-900/5 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:bg-white/8 dark:text-slate-300">
                  {insight.metric}
                </span>
              ) : null}
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
              {insight.text}
            </p>
          </motion.article>
        ))}
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/*  Ma'lumotlar jadvali                                               */
/* ------------------------------------------------------------------ */

function DataTable({ analysis }: { analysis: AnalysisResult }) {
  const [expanded, setExpanded] = useState(false);
  const rows = expanded ? analysis.rows : analysis.rows.slice(0, 10);

  return (
    <Card className="p-4 sm:p-5">
      <CardHeader
        title="Tozalangan ma'lumotlar jadvali"
        subtitle="Tahlil uchun ishlatilgan yakuniy dataset"
        icon={<Table2 className="h-4 w-4" />}
        action={
          <button
            onClick={() => setExpanded((v) => !v)}
            className="text-[11px] font-semibold text-brand-600 hover:underline dark:text-brand-300"
          >
            {expanded ? "Qisqartirish" : `Barchasi (${analysis.rows.length})`}
          </button>
        }
      />

      <div className="no-scrollbar mt-3 max-h-[320px] overflow-auto rounded-xl border border-slate-200/70 dark:border-white/6">
        <table className="w-full min-w-[640px] text-left text-[11px]">
          <thead className="sticky top-0 z-10 bg-white/90 backdrop-blur dark:bg-ink-850/95">
            <tr className="text-[9px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {["Sana / vaqt", "Harorat", "Namlik", "Bosim", "Shamol", "Yog'in", "Ehtimol", "Bulut"].map(
                (heading) => (
                  <th key={heading} className="whitespace-nowrap px-2.5 py-2 font-bold">
                    {heading}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.dt}
                className="border-t border-slate-200/60 text-slate-600 transition-colors hover:bg-brand-500/[0.05] dark:border-white/5 dark:text-slate-300"
              >
                <td className="whitespace-nowrap px-2.5 py-1.5 font-medium">
                  {row.dayLabel} {row.timeLabel}
                </td>
                <td className="px-2.5 py-1.5 tabular-nums">{formatNumber(row.temp)}°</td>
                <td className="px-2.5 py-1.5 tabular-nums">{row.humidity}%</td>
                <td className="px-2.5 py-1.5 tabular-nums">{row.pressure}</td>
                <td className="px-2.5 py-1.5 tabular-nums">{formatNumber(row.windSpeed)}</td>
                <td className="px-2.5 py-1.5 tabular-nums">{formatNumber(row.precip)} mm</td>
                <td className="px-2.5 py-1.5 tabular-nums">{row.pop}%</td>
                <td className="px-2.5 py-1.5 tabular-nums">{row.clouds}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/*  Asosiy eksport                                                    */
/* ------------------------------------------------------------------ */

export function WeatherAnalytics({ analysis }: { analysis: AnalysisResult }) {
  const [tab, setTab] = useState<"charts" | "matrix" | "insights">("charts");

  const tabs = [
    { id: "charts" as const, label: "Grafiklar", icon: <LineChartIcon className="h-3.5 w-3.5" /> },
    { id: "matrix" as const, label: "Korrelyatsiya", icon: <Sigma className="h-3.5 w-3.5" /> },
    { id: "insights" as const, label: "Xulosalar", icon: <Brain className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-base font-extrabold tracking-tight text-slate-900 sm:text-lg dark:text-white">
            Ma'lumotlar tahlili moduli
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            6 bo'limli statistik tahlil · Pirsan korrelyatsiyasi · avtomatik xulosalar
          </p>
        </div>

        <div className="flex gap-1 rounded-xl border border-slate-200/70 bg-white/50 p-1 dark:border-white/8 dark:bg-white/[0.04]">
          {tabs.map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={cn(
                "relative flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors",
                tab === item.id
                  ? "text-white"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white",
              )}
            >
              {tab === item.id ? (
                <motion.span
                  layoutId="analytics-tab"
                  className="absolute inset-0 rounded-lg bg-gradient-to-r from-brand-600 to-accent-500 shadow"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              ) : null}
              <span className="relative flex items-center gap-1.5">
                {item.icon}
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22 }}
          className="space-y-3"
        >
          {tab === "charts" ? (
            <div className="grid gap-3 xl:grid-cols-2">
              <DatasetOverview analysis={analysis} />
              <TemperatureDynamics analysis={analysis} />
              <TempHumidityScatter analysis={analysis} />
              <PrecipitationAnalysis analysis={analysis} />
            </div>
          ) : null}

          {tab === "matrix" ? (
            <div className="grid gap-3 xl:grid-cols-2">
              <CorrelationMatrix analysis={analysis} />
              <div className="space-y-3">
                <Card className="p-4 sm:p-5">
                  <CardHeader
                    title="Juftliklar bo'yicha tafsilot"
                    subtitle="Barcha o'zgaruvchilar orasidagi Pirsan koeffitsientlari"
                    icon={<Sigma className="h-4 w-4" />}
                  />
                  <div className="mt-3 space-y-1">
                    <div className="grid grid-cols-[1fr_auto_auto_auto] gap-2 border-b border-slate-200/70 pb-1.5 text-[9px] font-bold uppercase tracking-wider text-slate-400 dark:border-white/8">
                      <span>Juftlik</span>
                      <span className="w-12 text-right">r</span>
                      <span className="w-12 text-right">p</span>
                      <span className="w-16 text-right">Kuch</span>
                    </div>
                    {analysis.correlations.map((entry) => (
                      <div
                        key={`${entry.a}-${entry.b}`}
                        className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-2 py-1 text-[11px]"
                      >
                        <span className="truncate text-slate-600 dark:text-slate-300">
                          {entry.a} ↔ {entry.b}
                        </span>
                        <span
                          className={cn(
                            "w-12 text-right font-bold tabular-nums",
                            entry.r > 0
                              ? "text-emerald-600 dark:text-emerald-400"
                              : entry.r < 0
                                ? "text-rose-600 dark:text-rose-400"
                                : "text-slate-500",
                          )}
                        >
                          {entry.r > 0 ? "+" : ""}
                          {entry.r.toFixed(2)}
                        </span>
                        <span className="w-12 text-right tabular-nums text-slate-500 dark:text-slate-400">
                          {entry.p < 0.001 ? "<.001" : entry.p.toFixed(3)}
                        </span>
                        <span className="w-16 truncate text-right text-[10px] text-slate-400 dark:text-slate-500">
                          {entry.strength}
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 flex items-center gap-1 text-[10px] text-slate-400 dark:text-slate-500">
                    <Minus className="h-3 w-3" />
                    p &lt; 0.05 statistik ahamiyatli (n = {analysis.summary.records})
                  </p>
                </Card>

                <DataTable analysis={analysis} />
              </div>
            </div>
          ) : null}

          {tab === "insights" ? (
            <div className="grid gap-3 xl:grid-cols-2">
              <AutoInsights analysis={analysis} />
              <div className="space-y-3">
                <Card className="p-4 sm:p-5">
                  <CardHeader
                    title="Statistik xulosa kartasi"
                    subtitle="Asosiy ko'rsatkichlar bir joyda"
                    icon={<Activity className="h-4 w-4" />}
                  />
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <StatTile
                      label="Eng yuqori harorat"
                      value={Math.round(analysis.summary.tempMax)}
                      unit="°C"
                      tone="warm"
                    />
                    <StatTile
                      label="Eng past harorat"
                      value={Math.round(analysis.summary.tempMin)}
                      unit="°C"
                      tone="cool"
                    />
                    <StatTile
                      label="O'rtacha harorat"
                      value={formatNumber(analysis.summary.tempAvg)}
                      unit="°C"
                      tone="brand"
                    />
                    <StatTile
                      label="Trend (kunlik)"
                      value={`${analysis.tempRegression.perDay > 0 ? "+" : ""}${analysis.tempRegression.perDay.toFixed(2)}`}
                      unit="°C"
                    />
                    <StatTile
                      label="Trend R²"
                      value={analysis.tempRegression.r2.toFixed(2)}
                      hint="model izohi"
                    />
                    <StatTile
                      label="Jami yog'in"
                      value={formatNumber(analysis.summary.precipTotal)}
                      unit="mm"
                      tone="cool"
                    />
                  </div>
                </Card>

                <Card className="p-4 sm:p-5">
                  <CardHeader
                    title="Metodologiya"
                    subtitle="Hisoblash usullari haqida qisqacha"
                    icon={<Brain className="h-4 w-4" />}
                  />
                  <ul className="mt-3 space-y-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                    <li className="flex gap-2">
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
                      <span>
                        <b>Pirsan korrelyatsiyasi:</b> r = Σ(xᵢ−x̄)(yᵢ−ȳ) / √(Σ(xᵢ−x̄)²·Σ(yᵢ−ȳ)²).
                        Qiymat −1…+1 oralig'ida, chiziqli bog'liqlik kuchini bildiradi.
                      </span>
                    </li>
                    <li className="flex gap-2">
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
                      <span>
                        <b>Regressiya:</b> eng kichik kvadratlar usulida y = ax + b to'g'ri chizig'i
                        baholanadi, R² model izohlovchi qismini ko'rsatadi.
                      </span>
                    </li>
                    <li className="flex gap-2">
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
                      <span>
                        <b>p-value:</b> t = r·√((n−2)/(1−r²)) statistikasi orqali ahamiyatlilik
                        baholanadi; p &lt; 0.05 — ishonchli bog'liqlik.
                      </span>
                    </li>
                    <li className="flex gap-2">
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
                      <span>
                        <b>Tozalash:</b> NaN, ±∞, fizik chegaradan chiqqan qiymatlar olib tashlanadi;
                        bo'sh maydonlar o'rtacha bilan to'ldiriladi.
                      </span>
                    </li>
                  </ul>
                </Card>
              </div>
            </div>
          ) : null}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
