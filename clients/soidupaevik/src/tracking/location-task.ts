import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';

import { LOCATION_TASK_NAME, MAX_POINT_ACCURACY_METERS, METERS_PER_SECOND_TO_KMH } from '../constants';
import { removeScheduledNotification, setReviewNotification } from '../notifications/notifications';
import { getStrings } from '../i18n/language';
import { setStoredValue } from '../storage/database';
import { getProfile } from '../storage/profile';
import { getAutoStep, getIsRealTrip } from '../trips/auto-detection';
import { getSegmentKm } from '../trips/geo';
import type { GeoPoint, ManualTripState } from '../trips/trip';
import { AUTO_TRIP_KEY, getAutoTripState, getManualTripState, MANUAL_TRIP_KEY, setFinishedAutoTrip, setManualActivityRefreshed } from '../trips/trip-service';

type LocationTaskData = {
  locations: Location.LocationObject[];
};

const getGeoPoint = (location: Location.LocationObject): GeoPoint => ({
  latitude: location.coords.latitude,
  longitude: location.coords.longitude,
  recordedAt: location.timestamp,
  speedKmh: Math.max(0, (location.coords.speed ?? 0) * METERS_PER_SECOND_TO_KMH),
});

const getIsAccurate = (location: Location.LocationObject): boolean => (location.coords.accuracy ?? Infinity) <= MAX_POINT_ACCURACY_METERS;

const setManualPoint = async (state: ManualTripState, point: GeoPoint): Promise<undefined> => {
  const segmentKm = getSegmentKm({ latitude: state.lastLatitude, longitude: state.lastLongitude, recordedAt: state.lastPointAt, speedKmh: 0 }, point);
  const nextState: ManualTripState = {
    ...state,
    distanceKm: state.distanceKm + segmentKm,
    lastLatitude: segmentKm > 0 || state.lastLatitude === 0 ? point.latitude : state.lastLatitude,
    lastLongitude: segmentKm > 0 || state.lastLongitude === 0 ? point.longitude : state.lastLongitude,
    lastPointAt: point.recordedAt,
    startLatitude: state.startLatitude === 0 ? point.latitude : state.startLatitude,
    startLongitude: state.startLongitude === 0 ? point.longitude : state.startLongitude,
  };
  await setStoredValue(MANUAL_TRIP_KEY, nextState);
  await setManualActivityRefreshed(nextState);
  return undefined;
};

const setAutoPoint = async (point: GeoPoint): Promise<undefined> => {
  const state = await getAutoTripState();
  const step = getAutoStep(state, point);
  if (step.finishedTrip !== null) {
    await setFinishedAutoTrip(step.finishedTrip);
  }
  if (step.nextState === null) {
    await setStoredValue(AUTO_TRIP_KEY, null);
    return undefined;
  }
  if (!step.isMoving || !getIsRealTrip(step.nextState)) {
    await setStoredValue(AUTO_TRIP_KEY, step.nextState);
    return undefined;
  }
  await removeScheduledNotification(step.nextState.notificationId);
  const strings = getStrings((await getProfile()).language);
  const notificationId = await setReviewNotification(step.nextState.distanceKm, step.nextState.startedAt, strings);
  await setStoredValue(AUTO_TRIP_KEY, { ...step.nextState, notificationId });
  return undefined;
};

TaskManager.defineTask<LocationTaskData>(LOCATION_TASK_NAME, async ({ data, error }) => {
  if (error) {
    return;
  }
  const points = data.locations.filter(getIsAccurate).map(getGeoPoint);
  await points.reduce<Promise<undefined>>(async (previous, point) => {
    await previous;
    const manualState = await getManualTripState();
    return manualState === null ? setAutoPoint(point) : setManualPoint(manualState, point);
  }, Promise.resolve(undefined));
});
