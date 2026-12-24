import { Platform } from 'react-native';
import { nativeApplicationVersion } from 'expo-application';
import { API_URL, APP_ID, APP_ID_HEADER, DEVICE_UUID_HEADER } from '../constants/api';

const APP_VERSION_HEADER = 'x-app-version';
const PLATFORM_HEADER = 'x-platform';
const JSON_CONTENT_TYPE = 'application/json';

export type AnalyticsPayload = Record<string, string | number | boolean>;

export const setEvent = async (deviceUuid: string, type: string, payload: AnalyticsPayload): Promise<undefined> => {
  await fetch(`${API_URL}/v1/events`, {
    method: 'POST',
    headers: {
      [APP_ID_HEADER]: APP_ID,
      [DEVICE_UUID_HEADER]: deviceUuid,
      [APP_VERSION_HEADER]: nativeApplicationVersion ?? '',
      [PLATFORM_HEADER]: Platform.OS,
      'Content-Type': JSON_CONTENT_TYPE,
    },
    body: JSON.stringify({ type, payload }),
  });
  return undefined;
};
