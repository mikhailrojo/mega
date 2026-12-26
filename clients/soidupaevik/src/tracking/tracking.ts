import * as Location from 'expo-location';

import { LOCATION_DISTANCE_INTERVAL_METERS, LOCATION_TASK_NAME } from '../constants';

const GRANTED = 'granted';

export const getIsBackgroundLocationGranted = async (): Promise<boolean> => {
  const permission = await Location.getBackgroundPermissionsAsync();
  return permission.status === GRANTED;
};

export const getIsLocationGranted = async (): Promise<boolean> => {
  const foreground = await Location.requestForegroundPermissionsAsync();
  if (foreground.status !== GRANTED) {
    return false;
  }
  const background = await Location.requestBackgroundPermissionsAsync();
  return background.status === GRANTED;
};

export const getIsTracking = (): Promise<boolean> => Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);

export const setTrackingStarted = async (): Promise<undefined> => {
  if (!(await getIsBackgroundLocationGranted())) {
    return undefined;
  }
  await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
    accuracy: Location.Accuracy.High,
    activityType: Location.ActivityType.AutomotiveNavigation,
    distanceInterval: LOCATION_DISTANCE_INTERVAL_METERS,
    pausesUpdatesAutomatically: false,
    showsBackgroundLocationIndicator: false,
  });
  return undefined;
};

export const setTrackingStopped = async (): Promise<undefined> => {
  if (await getIsTracking()) {
    await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
  }
  return undefined;
};
