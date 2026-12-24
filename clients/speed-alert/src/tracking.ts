import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';

import { LOCATION_DISTANCE_INTERVAL_METERS, LOCATION_TASK_NAME } from './constants';

export type PermissionProblem = 'notifications' | 'foreground-location' | 'background-location';

const PERMISSION_GRANTED = 'granted';

export const getNotificationPermissionProblem = async (): Promise<PermissionProblem | undefined> => {
  const notificationPermission = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: true },
  });
  return notificationPermission.granted ? undefined : 'notifications';
};

export const getLocationPermissionProblem = async (): Promise<PermissionProblem | undefined> => {
  const foregroundPermission = await Location.requestForegroundPermissionsAsync();
  if (foregroundPermission.status !== PERMISSION_GRANTED) {
    return 'foreground-location';
  }
  const backgroundPermission = await Location.requestBackgroundPermissionsAsync();
  return backgroundPermission.status === PERMISSION_GRANTED ? undefined : 'background-location';
};

export const getMissingPermission = async (): Promise<PermissionProblem | undefined> =>
  (await getNotificationPermissionProblem()) ?? (await getLocationPermissionProblem());

export const startTracking = (): Promise<void> =>
  Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
    accuracy: Location.Accuracy.BestForNavigation,
    activityType: Location.ActivityType.AutomotiveNavigation,
    distanceInterval: LOCATION_DISTANCE_INTERVAL_METERS,
    pausesUpdatesAutomatically: false,
    showsBackgroundLocationIndicator: true,
  });

export const stopTracking = (): Promise<void> => Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);

export const getIsTracking = (): Promise<boolean> => Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);
