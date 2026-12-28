import * as Location from 'expo-location';
import { Platform } from 'react-native';

import { COLORS } from '../theme';
import { LOCATION_TASK_NAME } from '../constants';
import { setEventLogged } from '../diagnostics/event-log';
import { getStrings } from '../i18n/language';
import { getProfile } from '../storage/profile';
import { getDesiredLocationMode, getLocationModeSettings, type LocationAccuracyLevel, type LocationActivity, type LocationMode } from './location-mode';
import { getStoredLocationMode, setLastIdlePoint, setStoredLocationMode } from './location-mode-store';

const GRANTED = 'granted';
const ANDROID_PLATFORM = 'android';
const ANDROID_TRIP_INTERVAL_MS = 5000;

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

const ACCURACY_BY_LEVEL: Record<LocationAccuracyLevel, Location.Accuracy> = {
  balanced: Location.Accuracy.Balanced,
  high: Location.Accuracy.High,
};

const ACTIVITY_BY_KIND: Record<LocationActivity, Location.ActivityType> = {
  other: Location.ActivityType.Other,
  automotive: Location.ActivityType.AutomotiveNavigation,
};

const getIntervalOptions = (mode: LocationMode, distanceIntervalMeters: number): Pick<Location.LocationTaskOptions, 'distanceInterval' | 'timeInterval'> =>
  Platform.OS === ANDROID_PLATFORM && mode === 'trip' ? { distanceInterval: 0, timeInterval: ANDROID_TRIP_INTERVAL_MS } : { distanceInterval: distanceIntervalMeters };

const setModeTransitionStored = async (mode: LocationMode, reason: string): Promise<undefined> => {
  const stored = await getStoredLocationMode();
  if (stored?.mode === mode) {
    return undefined;
  }
  await setStoredLocationMode({ mode, since: Date.now() });
  if (mode === 'trip') {
    await setLastIdlePoint(null);
  }
  await setEventLogged(`location mode: ${stored?.mode ?? 'off'} → ${mode} (${reason})`);
  return undefined;
};

export const setLocationModeStarted = async (mode: LocationMode, isIndicatorShown: boolean, reason: string): Promise<undefined> => {
  if ((await getAccessLevel()) === 'none') {
    return undefined;
  }
  const strings = getStrings(await getProfile());
  const settings = getLocationModeSettings(mode, isIndicatorShown);
  await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
    foregroundService: {
      notificationTitle: mode === 'trip' ? strings.trackingServiceTripTitle : strings.trackingServiceTitle,
      notificationBody: strings.trackingServiceBody,
      notificationColor: COLORS.ground,
    },
    accuracy: ACCURACY_BY_LEVEL[settings.accuracy],
    activityType: ACTIVITY_BY_KIND[settings.activity],
    ...getIntervalOptions(mode, settings.distanceIntervalMeters),
    pausesUpdatesAutomatically: false,
    showsBackgroundLocationIndicator: settings.isIndicatorShown,
  });
  return setModeTransitionStored(mode, reason);
};

export const setTrackingStarted = (isTripActive: boolean): Promise<undefined> =>
  setLocationModeStarted(isTripActive ? 'trip' : 'idle', isTripActive, isTripActive ? 'trip started' : 'no trip');

export const setTrackingStopped = async (): Promise<undefined> => {
  if (await getIsTracking()) {
    await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
  }
  if ((await getStoredLocationMode()) !== null) {
    await setStoredLocationMode(null);
    await setEventLogged('location mode: off');
  }
  return undefined;
};

export const setTrackingForLevel = async (level: AccessLevel, isTripActive: boolean): Promise<undefined> => {
  const mode = getDesiredLocationMode(level === 'always', isTripActive);
  if (mode === null) {
    return setTrackingStopped();
  }
  return setLocationModeStarted(mode, isTripActive, isTripActive ? 'trip started' : 'trip ended');
};

export const setIdleModeResumed = async (reason: string): Promise<undefined> => {
  if ((await getAccessLevel()) !== 'always') {
    return undefined;
  }
  return setLocationModeStarted('idle', false, reason);
};
