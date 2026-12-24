import { API_URL, APP_ID, APP_ID_HEADER, DEVICE_UUID_HEADER } from '../constants';
import type { Track } from './track';

export const getPlatformHeaders = (deviceUuid: string): Record<string, string> => ({
  [APP_ID_HEADER]: APP_ID,
  [DEVICE_UUID_HEADER]: deviceUuid,
});

export const getApiUrl = (path: string): string => `${API_URL}${path}`;

export const getTracks = async (deviceUuid: string): Promise<Track[]> => {
  const response = await fetch(getApiUrl(`/v1/apps/${APP_ID}/tracks`), {
    headers: getPlatformHeaders(deviceUuid),
  });
  if (!response.ok) {
    throw new Error(`Tracks request failed: ${response.status}`);
  }
  return response.json();
};
