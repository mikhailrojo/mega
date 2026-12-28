import { Platform } from 'react-native';
import { nativeApplicationVersion } from 'expo-application';

import { getApiUrl, getPlatformHeaders } from './platform-api';

const APP_VERSION_HEADER = 'x-app-version';
const PLATFORM_HEADER = 'x-platform';
const JSON_CONTENT_TYPE = 'application/json';

export type AnalyticsPayload = Record<string, string | number | boolean>;

export const setEvent = async (deviceUuid: string, type: string, payload: AnalyticsPayload): Promise<undefined> => {
  await fetch(getApiUrl('/v1/events'), {
    method: 'POST',
    headers: {
      ...getPlatformHeaders(deviceUuid),
      [APP_VERSION_HEADER]: nativeApplicationVersion ?? '',
      [PLATFORM_HEADER]: Platform.OS,
      'Content-Type': JSON_CONTENT_TYPE,
    },
    body: JSON.stringify({ type, payload }),
  });
  return undefined;
};
