import { Platform } from 'react-native';
import { addPushToStartTokenListener } from 'expo-widgets';

import { getApsEnvironment } from '../../modules/app-environment';
import { getApiUrl, getPlatformHeaders } from '../api/platform-api';
import { getDeviceUuid } from '../device/device-uuid';
import { setEventLogged } from '../diagnostics/event-log';
import { getStoredValue, setStoredValue } from '../storage/database';
import type { TripActivityProps } from './TripActivity';

const TOKEN_PATH = '/v1/apps/soidupaevik/live-activity/token';
const START_PATH = '/v1/apps/soidupaevik/live-activity/start';
const JSON_CONTENT_TYPE = 'application/json';
const REMOTE_START_KEY = 'live-activity-remote-start';
const TOKEN_STATE_KEY = 'live-activity-token-state';
const IOS = 'ios';

export type PushTokenState = {
  sentAt: number;
  environment: string;
};

const setJsonPosted = async (path: string, body: object): Promise<boolean> => {
  const response = await fetch(getApiUrl(path), {
    method: 'POST',
    headers: { ...getPlatformHeaders(await getDeviceUuid()), 'Content-Type': JSON_CONTENT_TYPE },
    body: JSON.stringify(body),
  });
  return response.ok;
};

const setPushToStartTokenSent = async (pushToStartToken: string): Promise<undefined> => {
  const environment = getApsEnvironment();
  try {
    if (await setJsonPosted(TOKEN_PATH, { pushToStartToken, environment })) {
      await setStoredValue<PushTokenState>(TOKEN_STATE_KEY, { sentAt: Date.now(), environment });
    }
  } catch {
    return undefined;
  }
  return undefined;
};

export const getPushTokenState = (): Promise<PushTokenState | null> => getStoredValue<PushTokenState>(TOKEN_STATE_KEY);

export const setPushToStartListening = (): undefined => {
  if (Platform.OS !== IOS) {
    return undefined;
  }
  addPushToStartTokenListener((event) => void setPushToStartTokenSent(event.activityPushToStartToken));
  return undefined;
};

export const getIsRemoteStartSent = async (props: TripActivityProps): Promise<boolean> => {
  try {
    const isSent = await setJsonPosted(START_PATH, { props });
    await setEventLogged(`live activity push start: ${isSent ? 'sent' : 'failed'}`);
    return isSent;
  } catch {
    await setEventLogged('live activity push start: no network');
    return false;
  }
};

export const setRemoteActivityRequested = async (tripStartedAt: number, props: TripActivityProps): Promise<undefined> => {
  if (Platform.OS !== IOS || (await getStoredValue<number>(REMOTE_START_KEY)) === tripStartedAt) {
    return undefined;
  }
  await setStoredValue(REMOTE_START_KEY, tripStartedAt);
  await getIsRemoteStartSent(props);
  return undefined;
};
