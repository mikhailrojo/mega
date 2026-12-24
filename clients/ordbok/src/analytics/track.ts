import { Platform } from 'react-native';
import * as Application from 'expo-application';

import { API_URL, APP_ID, EVENTS_PATH } from '../constants/config';
import { deviceIdPromise } from './deviceId';
import type { EventPayload, EventType } from './types';

const UNKNOWN_VERSION = '0.0.0';

const sendEvent = async (type: EventType, payload: EventPayload) => {
  const deviceId = await deviceIdPromise;
  await fetch(`${API_URL}${EVENTS_PATH}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-app-id': APP_ID,
      'device-uuid': deviceId,
      'x-app-version': Application.nativeApplicationVersion ?? UNKNOWN_VERSION,
      'x-platform': `${Platform.OS} ${Platform.Version}`,
    },
    body: JSON.stringify({ type, payload }),
  });
};

export const track = (type: EventType, payload: EventPayload = {}) => {
  if (!API_URL) {
    return;
  }
  sendEvent(type, payload).catch(() => undefined);
};
