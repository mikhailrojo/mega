import * as Location from 'expo-location';

import { COLORS } from '../theme';
import { LOCATION_DISTANCE_INTERVAL_METERS, LOCATION_TASK_NAME } from '../constants';
import { getStrings } from '../i18n/language';
import { getProfile } from '../storage/profile';

const GRANTED = 'granted';

export type AccessLevel = 'always' | 'whenInUse' | 'none';

export const getAccessLevel = async (): Promise<AccessLevel> => {
  const background = await Location.getBackgroundPermissionsAsync();
  if (background.status === GRANTED) {
    return 'always';
  }
  const foreground = await Location.getForegroundPermissionsAsync();
  return foreground.status === GRANTED ? 'whenInUse' : 'none';
};

export const getRequestedAccessLevel = async (): Promise<AccessLevel> => {
  const foreground = await Location.requestForegroundPermissionsAsync();
  if (foreground.status !== GRANTED) {
    return 'none';
  }
  const background = await Location.requestBackgroundPermissionsAsync();
  return background.status === GRANTED ? 'always' : 'whenInUse';
};

export const getRequestedForegroundLevel = async (): Promise<AccessLevel> => {
  const foreground = await Location.getForegroundPermissionsAsync();
  if (foreground.status === GRANTED || !foreground.canAskAgain) {
    return getAccessLevel();
  }
  await Location.requestForegroundPermissionsAsync();
  return getAccessLevel();
};

export const getIsTracking = (): Promise<boolean> => Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);

export const setTrackingStarted = async (isTripActive: boolean): Promise<undefined> => {
  if ((await getAccessLevel()) === 'none') {
    return undefined;
  }
  const strings = getStrings((await getProfile()).language);
  await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
    foregroundService: {
      notificationTitle: isTripActive ? strings.trackingServiceTripTitle : strings.trackingServiceTitle,
      notificationBody: strings.trackingServiceBody,
      notificationColor: COLORS.ground,
    },
    accuracy: Location.Accuracy.High,
    activityType: Location.ActivityType.AutomotiveNavigation,
    distanceInterval: LOCATION_DISTANCE_INTERVAL_METERS,
    pausesUpdatesAutomatically: false,
    showsBackgroundLocationIndicator: isTripActive,
  });
  return undefined;
};

export const setTrackingStopped = async (): Promise<undefined> => {
  if (await getIsTracking()) {
    await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
  }
  return undefined;
};

export const setTrackingForLevel = async (level: AccessLevel, isTripActive: boolean): Promise<undefined> => {
  if (level === 'always' || isTripActive) {
    return setTrackingStarted(isTripActive);
  }
  return setTrackingStopped();
};
