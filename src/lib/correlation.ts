/**
 * Pirsan korrelyatsiyasi (Pearson product-moment correlation coefficient).
 * r ∈ [-1; +1]
 *   r = +1  → to'liq musbat chiziqli bog'liqlik
 *   r =  0  → chiziqli bog'liqlik yo'q
 *   r = -1  → to'liq manfiy chiziqli bog'liqlik
 *
 * Formula:
 *        Σ (xᵢ - x̄)(yᵢ - ȳ)
 *  r = ───────────────────────────
 *       √(Σ(xᵢ - x̄)² · Σ(yᵢ - ȳ)²)
 */
export function calculateCorrelation(x: number[], y: number[]): number {
  const n = x.length;
  if (n !== y.length || n === 0) return 0;

  const meanX = x.reduce((a, b) => a + b, 0) / n;
  const meanY = y.reduce((a, b) => a + b, 0) / n;

  let numerator = 0;
  let denomX = 0;
  let denomY = 0;

  for (let i = 0; i < n; i++) {
    const diffX = x[i] - meanX;
    const diffY = y[i] - meanY;
    numerator += diffX * diffY;
    denomX += diffX * diffX;
    denomY += diffY * diffY;
  }

  const denominator = Math.sqrt(denomX * denomY);
  if (denominator === 0) return 0;

  return Number((numerator / denominator).toFixed(2));
}

/** To'liq aniqlikdagi Pirsan koeffitsienti (yaxlitlanmagan) */
export function pearson(x: number[], y: number[]): number {
  const pairs: Array<[number, number]> = [];
  const n = Math.min(x.length, y.length);
  for (let i = 0; i < n; i++) {
    if (Number.isFinite(x[i]) && Number.isFinite(y[i])) pairs.push([x[i], y[i]]);
  }
  const m = pairs.length;
  if (m < 2) return 0;

  let sumX = 0;
  let sumY = 0;
  for (const [px, py] of pairs) {
    sumX += px;
    sumY += py;
  }
  const meanX = sumX / m;
  const meanY = sumY / m;

  let num = 0;
  let dx = 0;
  let dy = 0;
  for (const [px, py] of pairs) {
    const a = px - meanX;
    const b = py - meanY;
    num += a * b;
    dx += a * a;
    dy += b * b;
  }
  const den = Math.sqrt(dx * dy);
  if (den === 0) return 0;
  return Math.max(-1, Math.min(1, num / den));
}

export interface RegressionResult {
  slope: number;
  intercept: number;
  r2: number;
  n: number;
}

/** Eng kichik kvadratlar usuli: y = slope·x + intercept */
export function linearRegression(x: number[], y: number[]): RegressionResult {
  const n = Math.min(x.length, y.length);
  if (n < 2) return { slope: 0, intercept: 0, r2: 0, n: 0 };

  let sumX = 0;
  let sumY = 0;
  for (let i = 0; i < n; i++) {
    sumX += x[i];
    sumY += y[i];
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (x[i] - meanX) * (y[i] - meanY);
    den += (x[i] - meanX) ** 2;
  }
  if (den === 0) return { slope: 0, intercept: meanY, r2: 0, n };

  const slope = num / den;
  const intercept = meanY - slope * meanX;
  const r = pearson(x, y);

  return { slope, intercept, r2: r * r, n };
}

/** Standart normal taqsimot CDF (A&S 7.1.26 approksimatsiyasi) */
function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p =
    d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z >= 0 ? 1 - p : p;
}

/**
 * Ikki tomonlama p-value (taxminiy).
 * t = r·√((n-2)/(1-r²)),  df = n-2
 */
export function pearsonPValue(r: number, n: number): number {
  if (n < 3) return 1;
  const rr = Math.min(0.999999, Math.abs(r));
  if (rr === 0) return 1;
  const df = n - 2;
  const t = rr * Math.sqrt(df / (1 - rr * rr));
  // Student t → normal approksimatsiya (kichik df uchun korreksiya bilan)
  const z = t * (1 - 1 / (4 * df)) / Math.sqrt(1 + (t * t) / (2 * df));
  return Math.max(0, Math.min(1, 2 * (1 - normalCdf(z))));
}

export function describeStrength(r: number): string {
  const a = Math.abs(r);
  if (a < 0.1) return "bog'liqlik deyarli yo'q";
  if (a < 0.3) return "juda kuchsiz";
  if (a < 0.5) return "kuchsiz";
  if (a < 0.7) return "o'rtacha";
  if (a < 0.9) return "kuchli";
  return "juda kuchli";
}

export function directionOf(r: number): "positive" | "negative" | "none" {
  if (r > 0.1) return "positive";
  if (r < -0.1) return "negative";
  return "none";
}

export function significanceStars(p: number): string {
  if (p < 0.01) return "**";
  if (p < 0.05) return "*";
  return "";
}

export interface CorrelationVariable {
  key: string;
  label: string;
  values: number[];
}

/** Umumiy korrelyatsiya matritsasi (dublikat juftliklar olib tashlanadi) */
export function correlationMatrix(variables: CorrelationVariable[]) {
  const labels = variables.map((v) => v.label);
  const values = variables.map((a) =>
    variables.map((b) => {
      if (a.key === b.key) return 1;
      return Number(pearson(a.values, b.values).toFixed(2));
    }),
  );
  return { labels, values };
}
