import { API_URL, APP_ID, APP_ID_HEADER, DEVICE_UUID_HEADER } from './api-constants';

export const getPlatformHeaders = (deviceUuid: string): Record<string, string> => ({
  [APP_ID_HEADER]: APP_ID,
  [DEVICE_UUID_HEADER]: deviceUuid,
});

export const getApiUrl = (path: string): string => `${API_URL}${path}`;
