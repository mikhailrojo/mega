import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { getCalendars } from 'expo-localization';
import { API_URL, APP_ID, APP_ID_HEADER, DEVICE_UUID_HEADER } from '../constants/api';
import type { Coordinates } from './forecast';
import { getIsNotificationPermissionGranted } from '../notifications/notifications';

const JSON_CONTENT_TYPE = 'application/json';
const PUSH_SUBSCRIPTION_PATH = '/v1/push/subscription';

const getProjectId = (): string | undefined => {
  const projectId: unknown = Constants.expoConfig?.extra?.eas?.projectId;
  return typeof projectId === 'string' ? projectId : undefined;
};

export const setPushSubscription = async (coordinates: Coordinates, locale: string, deviceUuid: string): Promise<boolean> => {
  const projectId = getProjectId();
  if (!projectId || !(await getIsNotificationPermissionGranted())) {
    return false;
  }
  const { data: pushToken } = await Notifications.getExpoPushTokenAsync({ projectId });
  const response = await fetch(`${API_URL}${PUSH_SUBSCRIPTION_PATH}`, {
    method: 'PUT',
    headers: { 'Content-Type': JSON_CONTENT_TYPE, [APP_ID_HEADER]: APP_ID, [DEVICE_UUID_HEADER]: deviceUuid },
    body: JSON.stringify({
      pushToken,
      platform: Platform.OS,
      locale,
      timeZone: getCalendars().at(0)?.timeZone ?? null,
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
    }),
  });
  return response.ok;
};
