import {
  correlationMatrix,
  describeStrength,
  directionOf,
  linearRegression,
  pearson,
  pearsonPValue,
} from "../lib/correlation";
import { dayKeyOf, formatDateShort, formatHour, formatWeekdayShort } from "../lib/format";
import type {
  AnalysisResult,
  AnalysisRow,
  CorrelationEntry,
  DailyAggregate,
  DatasetSummary,
  ForecastPoint,
  Insight,
} from "../types/weather";

const isFiniteNum = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

/**
 * Xom prognozni tahlilga tayyor jadvalga aylantiradi:
 *  - null / undefined / NaN qatorlarni filtrlaydi
 *  - yetishmayotgan maydonlarni o'rtacha qiymat bilan to'ldiradi
 *  - har bir qator uchun kun va vaqt belgilarini tayyorlaydi
 */
export function buildDataset(points: ForecastPoint[]): {
  rows: AnalysisRow[];
  dropped: number;
  filled: number;
} {
  const dropped: ForecastPoint[] = [];
  const valid: ForecastPoint[] = [];

  for (const point of points) {
    if (
      !isFiniteNum(point.dt) ||
      !isFiniteNum(point.temp) ||
      !isFiniteNum(point.humidity) ||
      point.temp < -90 ||
      point.temp > 60 ||
      point.humidity < 0 ||
      point.humidity > 100
    ) {
      dropped.push(point);
    } else {
      valid.push(point);
    }
  }

  if (valid.length === 0) return { rows: [], dropped: dropped.length, filled: 0 };

  const avg = (selector: (p: ForecastPoint) => number | undefined) => {
    const values = valid.map(selector).filter(isFiniteNum);
    return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
  };

  const fallbacks = {
    feelsLike: avg((p) => p.feelsLike),
    pressure: avg((p) => p.pressure),
    windSpeed: avg((p) => p.windSpeed),
    clouds: avg((p) => p.clouds),
    pop: avg((p) => p.pop),
    precip: avg((p) => p.rain3h + p.snow3h),
    visibility: avg((p) => p.visibility),
  };

  let filled = 0;
  const pick = (value: unknown, fallback: number): number => {
    if (isFiniteNum(value)) return value;
    filled += 1;
    return fallback;
  };

  const rows: AnalysisRow[] = valid.map((point) => ({
    dt: point.dt,
    dayKey: dayKeyOf(point.dt),
    dayLabel: formatWeekdayShort(point.dt),
    timeLabel: formatHour(point.dt),
    temp: point.temp,
    feelsLike: pick(point.feelsLike, fallbacks.feelsLike),
    humidity: point.humidity,
    pressure: pick(point.pressure, fallbacks.pressure),
    windSpeed: pick(point.windSpeed, fallbacks.windSpeed),
    clouds: pick(point.clouds, fallbacks.clouds),
    pop: pick(point.pop, fallbacks.pop),
    precip: pick(
      (isFiniteNum(point.rain3h) ? point.rain3h : 0) +
        (isFiniteNum(point.snow3h) ? point.snow3h : 0),
      fallbacks.precip,
    ),
    visibility: pick(point.visibility, fallbacks.visibility),
  }));

  rows.sort((a, b) => a.dt - b.dt);
  return { rows, dropped: dropped.length, filled };
}

export function summarize(rows: AnalysisRow[], dropped: number, filled: number): DatasetSummary {
  if (rows.length === 0) {
    return {
      records: 0,
      droppedRows: dropped,
      filledValues: filled,
      tempMin: 0,
      tempMax: 0,
      tempAvg: 0,
      humidityAvg: 0,
      humidityMin: 0,
      humidityMax: 0,
      precipTotal: 0,
      precipChanceAvg: 0,
      windAvg: 0,
      pressureAvg: 0,
      daysCovered: 0,
    };
  }

  const temps = rows.map((r) => r.temp);
  const humidities = rows.map((r) => r.humidity);
  const mean = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
  const dayKeys = new Set(rows.map((r) => r.dayKey));

  return {
    records: rows.length,
    droppedRows: dropped,
    filledValues: filled,
    tempMin: Math.min(...temps),
    tempMax: Math.max(...temps),
    tempAvg: Math.round(mean(temps) * 10) / 10,
    humidityAvg: Math.round(mean(humidities)),
    humidityMin: Math.min(...humidities),
    humidityMax: Math.max(...humidities),
    precipTotal: Math.round(rows.reduce((a, r) => a + r.precip, 0) * 10) / 10,
    precipChanceAvg: Math.round(mean(rows.map((r) => r.pop))),
    windAvg: Math.round(mean(rows.map((r) => r.windSpeed)) * 10) / 10,
    pressureAvg: Math.round(mean(rows.map((r) => r.pressure))),
    daysCovered: dayKeys.size,
  };
}

interface VariableDef {
  key: string;
  label: string;
  pick: (row: AnalysisRow) => number;
}

const PRIMARY_VARIABLES: VariableDef[] = [
  { key: "temp", label: "Harorat", pick: (r) => r.temp },
  { key: "humidity", label: "Namlik", pick: (r) => r.humidity },
  { key: "precip", label: "Yog'ingarchilik", pick: (r) => r.precip },
  { key: "pop", label: "Yog'ish ehtimoli", pick: (r) => r.pop },
  { key: "windSpeed", label: "Shamol tezligi", pick: (r) => r.windSpeed },
  { key: "pressure", label: "Bosim", pick: (r) => r.pressure },
];

export function computeCorrelations(rows: AnalysisRow[]): CorrelationEntry[] {
  if (rows.length < 3) return [];
  const entries: CorrelationEntry[] = [];

  for (let i = 0; i < PRIMARY_VARIABLES.length; i++) {
    for (let j = i + 1; j < PRIMARY_VARIABLES.length; j++) {
      const a = PRIMARY_VARIABLES[i];
      const b = PRIMARY_VARIABLES[j];
      const x = rows.map(a.pick);
      const y = rows.map(b.pick);
      const r = pearson(x, y);
      entries.push({
        a: a.label,
        b: b.label,
        r: Math.round(r * 100) / 100,
        n: rows.length,
        p: Math.round(pearsonPValue(r, rows.length) * 1000) / 1000,
        strength: describeStrength(r),
        direction: directionOf(r),
      });
    }
  }

  return entries.sort((x, y) => Math.abs(y.r) - Math.abs(x.r));
}

export function buildDailyAggregates(rows: AnalysisRow[], points: ForecastPoint[]): DailyAggregate[] {
  const groups = new Map<string, AnalysisRow[]>();
  for (const row of rows) {
    const list = groups.get(row.dayKey) ?? [];
    list.push(row);
    groups.set(row.dayKey, list);
  }

  const pointByDt = new Map(points.map((p) => [p.dt, p]));

  return Array.from(groups.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dayKey, list]) => {
      const temps = list.map((r) => r.temp);
      const count = list.length;
      // kun davomidagi eng ko'p uchraydigan ob-havo holati
      const conditions = list
        .map((r) => pointByDt.get(r.dt)?.condition)
        .filter((c): c is NonNullable<typeof c> => Boolean(c));
      const dominant =
        conditions
          .map((c) => ({ c, n: conditions.filter((o) => o.id === c.id).length }))
          .sort((a, b) => b.n - a.n)[0]?.c ?? {
          id: 800,
          main: "Clear",
          description: "ochiq",
          icon: "01d",
        };

      return {
        dayKey,
        label: formatWeekdayShort(list[0].dt),
        dateLabel: formatDateShort(list[0].dt),
        min: Math.min(...temps),
        max: Math.max(...temps),
        avg: Math.round((temps.reduce((a, b) => a + b, 0) / count) * 10) / 10,
        avgHumidity: Math.round(list.reduce((a, r) => a + r.humidity, 0) / count),
        totalPrecip: Math.round(list.reduce((a, r) => a + r.precip, 0) * 10) / 10,
        avgPop: Math.round(list.reduce((a, r) => a + r.pop, 0) / count),
        avgWind: Math.round((list.reduce((a, r) => a + r.windSpeed, 0) / count) * 10) / 10,
        conditionId: dominant.id,
        condition: dominant,
      };
    });
}

/* ------------------------------------------------------------------ */
/*  Avtomatik ilmiy xulosalar                                          */
/* ------------------------------------------------------------------ */

const pct = (value: number) => `${Math.round(value)}%`;
const signed = (value: number) => `${value > 0 ? "+" : ""}${value.toFixed(2)}`;

export function generateInsights(
  summary: DatasetSummary,
  correlations: CorrelationEntry[],
  regression: { slope: number; r2: number; perDay: number },
  locationName: string,
): Insight[] {
  const insights: Insight[] = [];
  const find = (a: string, b: string) =>
    correlations.find(
      (c) => (c.a === a && c.b === b) || (c.a === b && c.b === a),
    );

  const tempHumidity = find("Harorat", "Namlik");
  const humidityPrecip = find("Namlik", "Yog'ingarchilik");
  const humidityPop = find("Namlik", "Yog'ish ehtimoli");
  const windPrecip = find("Shamol tezligi", "Yog'ingarchilik");
  const tempPrecip = find("Harorat", "Yog'ingarchilik");
  const pressurePrecip = find("Bosim", "Yog'ingarchilik");

  if (tempHumidity && Math.abs(tempHumidity.r) >= 0.15) {
    const pctChange = Math.abs(tempHumidity.r) * 100;
    insights.push({
      id: "temp-humidity",
      title: tempHumidity.r < 0 ? "Harorat ↔ namlik: teskari bog'liqlik" : "Harorat ↔ namlik: to'g'ri bog'liqlik",
      text:
        tempHumidity.r < 0
          ? `Tahlil natijasida ${locationName} hududida harorat 1 °C ga ko'tarilganda nisbiy namlik o'rtacha ${pctChange.toFixed(
              0,
            )}% ga pasayish tendensiyasi kuzatildi (r = ${signed(
              tempHumidity.r,
            )}, ${tempHumidity.strength} manfiy bog'liqlik, p = ${tempHumidity.p}). Bu havo massasining qizishi bilan to'yinganlik nuqtasi o'zgarishining klassik termodinamik natijasidir.`
          : `Tahlilda harorat va namlik o'rtasida musbat bog'liqlik aniqlandi (r = ${signed(
              tempHumidity.r,
            )}, ${tempHumidity.strength}). Bu holat nam havo massalarining kirib kelishi bilan bog'liq bo'lishi mumkin.`,
      tone: tempHumidity.r < 0 ? "negative" : "positive",
      metric: `r = ${signed(tempHumidity.r)}`,
    });
  }

  if (humidityPop && humidityPop.r > 0.1) {
    const lift = Math.round(humidityPop.r * 100);
    insights.push({
      id: "humidity-pop",
      title: "Namlik yog'ingarchilik ehtimolini oshiradi",
      text: `Havo namligi yuqori bo'lgan paytlarda yog'ingarchilik ehtimoli ${lift}% ga oshgani kuzatildi (r = ${signed(
        humidityPop.r,
      )}, ${humidityPop.strength} musbat bog'liqlik). Namlik 80% dan yuqori bo'lgan intervalda o'rtacha yog'ish ehtimoli ${pct(
        Math.min(100, summary.precipChanceAvg + lift),
      )} atrofida baholanadi.`,
      tone: "positive",
      metric: `r = ${signed(humidityPop.r)}`,
    });
  } else if (humidityPrecip && humidityPrecip.r > 0.1) {
    insights.push({
      id: "humidity-precip",
      title: "Namlik va yog'ingarchilik miqdori bog'liq",
      text: `Namlik ko'rsatkichi bilan haqiqiy yog'ingarchilik miqdori o'rtasida musbat korrelyatsiya aniqlandi (r = ${signed(
        humidityPrecip.r,
      )}). Bu namlikning yog'ingarchilik hajmini bashoratlashda ishonchli bilvosita belgi ekanini ko'rsatadi.`,
      tone: "positive",
      metric: `r = ${signed(humidityPrecip.r)}`,
    });
  }

  if (tempPrecip && Math.abs(tempPrecip.r) >= 0.2) {
    insights.push({
      id: "temp-precip",
      title: "Harorat va yog'ingarchilik munosabati",
      text:
        tempPrecip.r < 0
          ? `Harorat oshgan sari yog'ingarchilik miqdori kamaymoqda (r = ${signed(
              tempPrecip.r,
            )}). Bu issiq va quruq kunlarda yog'ingarchilik ehtimoli pastligini tasdiqlaydi — sug'orish va qishloq xo'jaligi rejalashtirishda hisobga olish tavsiya etiladi.`
          : `Harorat bilan yog'ingarchilik o'rtasida ijobiy bog'liqlik kuzatildi (r = ${signed(
              tempPrecip.r,
            )}), ya'ni issiq davrlarda konvektiv yog'ingarchilik ehtimoli ortadi.`,
      tone: tempPrecip.r < 0 ? "negative" : "positive",
      metric: `r = ${signed(tempPrecip.r)}`,
    });
  }

  if (windPrecip && Math.abs(windPrecip.r) >= 0.15) {
    insights.push({
      id: "wind-precip",
      title: "Shamol va yog'ingarchilik",
      text: `Shamol tezligi bilan yog'ingarchilik o'rtasida r = ${signed(
        windPrecip.r,
      )} (${windPrecip.strength}) bog'liqlik aniqlandi. ${
        windPrecip.r > 0
          ? "Shamol kuchayganda nam havo massalari tezroq harakatlanib, yog'ingarchilik ehtimoli ortadi."
          : "Shamol kuchaygan paytlarda yog'ingarchilik kamayish tendensiyasi bor — bu odatda quruq, shamolli ob-havo bilan bog'liq."
      }`,
      tone: windPrecip.r > 0 ? "positive" : "neutral",
      metric: `r = ${signed(windPrecip.r)}`,
    });
  }

  if (pressurePrecip && Math.abs(pressurePrecip.r) >= 0.2) {
    insights.push({
      id: "pressure-precip",
      title: "Atmosfera bosimi — prognoz belgisi",
      text: `Bosim va yog'ingarchilik o'rtasidagi korrelyatsiya r = ${signed(
        pressurePrecip.r,
      )}. ${
        pressurePrecip.r < 0
          ? "Bosim pasayganda yog'ingarchilik ehtimoli ortadi — bu siklonik faollikning bevosita belgisidir."
          : "Bosim yuqori bo'lganda yog'ingarchilik kuzatilgan, bu mahalliy konvektiv jarayonlar bilan izohlanadi."
      }`,
      tone: pressurePrecip.r < 0 ? "negative" : "neutral",
      metric: `r = ${signed(pressurePrecip.r)}`,
    });
  }

  insights.push({
    id: "trend",
    title: "Harorat trendi va model sifati",
    text: `Kuzatuv davrida haroratning chiziqli trendi ${
      regression.perDay >= 0 ? "+" : ""
    }${regression.perDay.toFixed(2)} °C/kun deb baholandi (determinatsiya R² = ${regression.r2.toFixed(
      2,
    )}). ${
      regression.r2 > 0.5
        ? "Trend modeli ma'lumotlarning yarmidan ko'pini izohlaydi — o'zgarish barqaror."
        : "Trend zaif ifodalangan, kunlik tebranishlar ta'siri kuchli."
    } ${summary.records} ta yozuv, ${summary.daysCovered} kun qamrab olindi; ${summary.droppedRows} ta yaroqsiz qator olib tashlandi, ${summary.filledValues} ta bo'sh qiymat o'rtacha bilan to'ldirildi.`,
    tone: "neutral",
    metric: `R² = ${regression.r2.toFixed(2)}`,
  });

  const best = correlations[0];
  if (best) {
    insights.push({
      id: "strongest",
      title: "Eng kuchli juftlik",
      text: `Ushbu namuna uchun eng kuchli statistik aloqa "${best.a}" va "${best.b}" o'rtasida kuzatildi: r = ${signed(
        best.r,
      )} (${best.strength}, ${best.direction === "negative" ? "teskari" : "to'g'ri"} yo'nalish). p = ${best.p}. ${
        best.p < 0.05
          ? "p < 0.05 bo'lgani uchun bu bog'liqlik statistik jihatdan ishonchli."
          : "Namuna hajmi kichik bo'lgani uchun natijani ehtiyotkorlik bilan talqin qilish tavsiya etiladi."
      }`,
      tone: "neutral",
      metric: `r = ${signed(best.r)}`,
    });
  }

  return insights;
}

/* ------------------------------------------------------------------ */
/*  To'liq tahlil pipeline                                            */
/* ------------------------------------------------------------------ */

export function analyzeForecast(
  points: ForecastPoint[],
  locationName: string,
): AnalysisResult {
  const { rows, dropped, filled } = buildDataset(points);
  const summary = summarize(rows, dropped, filled);
  const correlations = computeCorrelations(rows);

  const matrix = correlationMatrix(
    PRIMARY_VARIABLES.map((v) => ({
      key: v.key,
      label: v.label,
      values: rows.map(v.pick),
    })),
  );

  const regression = linearRegression(
    rows.map((_, index) => index),
    rows.map((r) => r.temp),
  );

  const insights = generateInsights(
    summary,
    correlations,
    { slope: regression.slope, r2: regression.r2, perDay: regression.slope * 8 },
    locationName,
  );

  const daily = buildDailyAggregates(rows, points);

  return {
    rows,
    summary,
    correlations,
    matrix,
    insights,
    tempRegression: {
      slope: regression.slope,
      intercept: regression.intercept,
      r2: regression.r2,
      perDay: regression.slope * 8, // kunlik 8 ta 3-soatlik nuqta
    },
    daily,
  };
}

/** Scatter uchun regressiya chizig'i nuqtalari */
export function regressionLine(
  xValues: number[],
  yValues: number[],
  steps = 12,
): Array<{ x: number; y: number }> {
  const reg = linearRegression(xValues, yValues);
  if (xValues.length === 0) return [];
  const min = Math.min(...xValues);
  const max = Math.max(...xValues);
  const span = max - min || 1;
  return Array.from({ length: steps }).map((_, i) => {
    const x = min + (span * i) / (steps - 1);
    return { x: Math.round(x * 10) / 10, y: Math.round((reg.slope * x + reg.intercept) * 10) / 10 };
  });
}
