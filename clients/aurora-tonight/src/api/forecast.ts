import { API_URL, APP_ID, APP_ID_HEADER, DEVICE_UUID_HEADER } from '../constants/api';

export type NightConfidence = 'forecast' | 'outlook';

export type ForecastNight = {
  date: string;
  chance: number;
  confidence: NightConfidence;
  isDark: boolean;
  windowStart: string | null;
  windowEnd: string | null;
  moonPhase: number;
  moonIllumination: number;
};

export type VirmalisedForecast = {
  generatedAt: string;
  location: {
    latitude: number;
    longitude: number;
    geomagneticLatitude: number;
    kpNeeded: number;
  };
  nights: ForecastNight[];
  sources: string[];
};

export type Coordinates = {
  latitude: number;
  longitude: number;
};

export const getForecast = async (coordinates: Coordinates, deviceUuid: string): Promise<VirmalisedForecast> => {
  const query = `lat=${coordinates.latitude}&lon=${coordinates.longitude}`;
  const response = await fetch(`${API_URL}/v1/apps/${APP_ID}/forecast?${query}`, {
    headers: { [APP_ID_HEADER]: APP_ID, [DEVICE_UUID_HEADER]: deviceUuid },
  });
  if (!response.ok) {
    throw new Error(`Forecast request failed: ${response.status}`);
  }
  return response.json();
};
