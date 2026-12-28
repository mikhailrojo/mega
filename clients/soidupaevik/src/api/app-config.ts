import { getDeviceUuid } from '../device/device-uuid';
import { getApiUrl, getPlatformHeaders } from './platform-api';
import { APP_ID } from './api-constants';

export type AppConfig = {
  trialDays: number;
};

export const getRemoteAppConfig = async (): Promise<AppConfig | null> => {
  try {
    const response = await fetch(getApiUrl(`/v1/apps/${APP_ID}/config`), { headers: getPlatformHeaders(await getDeviceUuid()) });
    if (!response.ok) {
      return null;
    }
    const config: AppConfig = await response.json();
    return Number.isInteger(config.trialDays) && config.trialDays > 0 ? config : null;
  } catch {
    return null;
  }
};
