const UZ_WEEKDAYS = ["Yak", "Dush", "Sesh", "Chor", "Pay", "Jum", "Shan"];
const UZ_WEEKDAYS_FULL = [
  "Yakshanba",
  "Dushanba",
  "Seshanba",
  "Chorshanba",
  "Payshanba",
  "Juma",
  "Shanba",
];
const UZ_MONTHS = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentabr",
  "oktabr",
  "noyabr",
  "dekabr",
];

export const toDate = (unixSeconds: number) => new Date(unixSeconds * 1000);

export const formatNumber = (value: number, digits = 1) =>
  value.toLocaleString("uz-UZ", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

export const formatHour = (unixSeconds: number) => {
  const d = toDate(unixSeconds);
  return `${String(d.getHours()).padStart(2, "0")}:00`;
};

export const formatWeekdayShort = (unixSeconds: number) => UZ_WEEKDAYS[toDate(unixSeconds).getDay()];

export const formatWeekdayLong = (unixSeconds: number) =>
  UZ_WEEKDAYS_FULL[toDate(unixSeconds).getDay()];

export const formatDateShort = (unixSeconds: number) => {
  const d = toDate(unixSeconds);
  return `${d.getDate()} ${UZ_MONTHS[d.getMonth()]}`;
};

export const formatFullDate = (unixSeconds: number) => {
  const d = toDate(unixSeconds);
  return `${d.getDate()} ${UZ_MONTHS[d.getMonth()]} ${d.getFullYear()}, ${formatWeekdayLong(unixSeconds)}`;
};

export const dayKeyOf = (unixSeconds: number) => {
  const d = toDate(unixSeconds);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
};

const WIND_DIRECTIONS = [
  "shimoliy",
  "shimoli-sharqiy",
  "sharqiy",
  "janubi-sharqiy",
  "janubiy",
  "janubi-g'arbiy",
  "g'arbiy",
  "shimoli-g'arbiy",
];

export function windDirection(deg: number): string {
  const index = Math.round(((deg % 360) / 45)) % 8;
  return WIND_DIRECTIONS[index];
}

export function windArrowRotation(deg: number): number {
  return (deg + 180) % 360;
}

export function uvLevel(uv: number): { label: string; tone: "ok" | "warn" | "bad" } {
  if (uv < 3) return { label: "Past", tone: "ok" };
  if (uv < 6) return { label: "O'rtacha", tone: "warn" };
  if (uv < 8) return { label: "Yuqori", tone: "bad" };
  if (uv < 11) return { label: "Juda yuqori", tone: "bad" };
  return { label: "Ekstremal", tone: "bad" };
}

export function visibilityLabel(meters: number): string {
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`;
}

export const normalizeText = (value: string) =>
  value
    .toLowerCase()
    .replace(/[ʻ‘'’`´]/g, "")
    .replace(/[^a-z0-9\u0400-\u04FF\s]/g, "")
    .trim();
