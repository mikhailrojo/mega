export type NightConfidence = 'forecast' | 'outlook';

export type ForecastNight = {
  date: string;
  chance: number;
  confidence: NightConfidence;
  isDark: boolean;
  windowStart: string | null;
  windowEnd: string | null;
};

export type ForecastLocation = {
  latitude: number;
  longitude: number;
  geomagneticLatitude: number;
  kpNeeded: number;
};

export type VirmalisedForecast = {
  generatedAt: string;
  location: ForecastLocation;
  nights: ForecastNight[];
  sources: string[];
};
