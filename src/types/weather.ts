export interface GeoPoint {
  lat: number;
  lon: number;
}

export type LocationSource = "geolocation" | "ip" | "search" | "map" | "default";

export interface LocationInfo extends GeoPoint {
  name: string;
  regionName?: string;
  country?: string;
  source: LocationSource;
}

export interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

/** Normalizatsiya qilingan joriy ob-havo */
export interface CurrentWeather {
  dt: number;
  name: string;
  country?: string;
  temp: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDeg: number;
  windGust?: number;
  clouds: number;
  visibility: number;
  condition: WeatherCondition;
  sunrise: number;
  sunset: number;
  isDay: boolean;
  rain1h?: number;
  snow1h?: number;
}

/** 3 soatlik prognoz nuqtasi (5 kunlik) */
export interface ForecastPoint {
  dt: number;
  temp: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDeg: number;
  clouds: number;
  pop: number;
  rain3h: number;
  snow3h: number;
  visibility: number;
  condition: WeatherCondition;
  isDay: boolean;
}

export interface ForecastBundle {
  city: { name: string; country: string; sunrise: number; sunset: number; timezone: number };
  points: ForecastPoint[];
}

export interface AirQuality {
  aqi: number;
  pm2_5: number;
  pm10: number;
  no2: number;
  o3: number;
}

export interface WeatherBundle {
  current: CurrentWeather;
  forecast: ForecastBundle;
  uvIndex: number | null;
  uvEstimated: boolean;
  air: AirQuality | null;
  fetchedAt: number;
}

/** Tahlil uchun tozalangan qator */
export interface AnalysisRow {
  dt: number;
  dayKey: string;
  dayLabel: string;
  timeLabel: string;
  temp: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  clouds: number;
  pop: number;
  precip: number;
  visibility: number;
}

export interface DatasetSummary {
  records: number;
  droppedRows: number;
  filledValues: number;
  tempMin: number;
  tempMax: number;
  tempAvg: number;
  humidityAvg: number;
  humidityMin: number;
  humidityMax: number;
  precipTotal: number;
  precipChanceAvg: number;
  windAvg: number;
  pressureAvg: number;
  daysCovered: number;
}

export interface CorrelationEntry {
  a: string;
  b: string;
  r: number;
  n: number;
  p: number;
  strength: string;
  direction: "positive" | "negative" | "none";
}

export interface Insight {
  id: string;
  title: string;
  text: string;
  tone: "positive" | "negative" | "neutral";
  metric?: string;
}

export interface AnalysisResult {
  rows: AnalysisRow[];
  summary: DatasetSummary;
  correlations: CorrelationEntry[];
  matrix: { labels: string[]; values: number[][] };
  insights: Insight[];
  tempRegression: { slope: number; intercept: number; r2: number; perDay: number };
  daily: DailyAggregate[];
}

export interface DailyAggregate {
  dayKey: string;
  label: string;
  dateLabel: string;
  min: number;
  max: number;
  avg: number;
  avgHumidity: number;
  totalPrecip: number;
  avgPop: number;
  avgWind: number;
  conditionId: number;
  condition: WeatherCondition;
}
