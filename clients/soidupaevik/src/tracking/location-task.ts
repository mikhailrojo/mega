import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';

import { ANALYTICS_EVENTS, track } from '../analytics/track';
import { LOCATION_TASK_NAME, MAX_POINT_ACCURACY_METERS, METERS_PER_SECOND_TO_KMH } from '../constants';
import { setStoredValue, setTripPointAdded } from '../storage/database';
import { getAutoStep } from '../trips/auto-detection';
import { getSegmentKm } from '../trips/geo';
import type { GeoPoint, ManualTripState } from '../trips/trip';
import { AUTO_TRIP_KEY, getAutoTripState, getManualTripState, MANUAL_TRIP_KEY, setAutoActivityRefreshed, setFinishedAutoTrip, setManualActivityRefreshed } from '../trips/trip-service';
import { setEventLogged } from '../diagnostics/event-log';
import { getLastLocation, setLocationBatchStored } from '../diagnostics/location-stats';

type LocationTaskData = {
  locations: Location.LocationObject[];
};

const getGeoPoint = (location: Location.LocationObject): GeoPoint => ({
  latitude: location.coords.latitude,
  longitude: location.coords.longitude,
  recordedAt: location.timestamp,
  speedKmh: Math.max(0, (location.coords.speed ?? 0) * METERS_PER_SECOND_TO_KMH),
});

const BATCH_LOG_INTERVAL_MS = 60000;

const setLocationBatchLogged = async (locations: Location.LocationObject[], acceptedCount: number): Promise<undefined> => {
  const lastLocation = locations.at(-1);
  if (lastLocation === undefined) {
    return undefined;
  }
  const previous = await getLastLocation();
  const speedKmh = Math.max(0, (lastLocation.coords.speed ?? 0) * METERS_PER_SECOND_TO_KMH);
  const accuracyMeters = Math.round(lastLocation.coords.accuracy ?? 0);
  await setLocationBatchStored({ at: lastLocation.timestamp, speedKmh, accuracyMeters }, locations.length);
  if (previous === null || lastLocation.timestamp - previous.at > BATCH_LOG_INTERVAL_MS) {
    await setEventLogged(`location: ${locations.length} points, ${acceptedCount} accurate, ${Math.round(speedKmh)} km/h, ±${accuracyMeters} m`);
  }
  return undefined;
};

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
  await setTripPointAdded(state.startedAt, point);
  await setManualActivityRefreshed(nextState);
  return undefined;
};

const setAutoPoint = async (point: GeoPoint): Promise<undefined> => {
  const state = await getAutoTripState();
  const step = getAutoStep(state, point);
  if (step.finishedTrip !== null) {
    await setFinishedAutoTrip(step.finishedTrip);
  }
  if (step.nextState !== null && step.nextState.startedAt === point.recordedAt) {
    track(ANALYTICS_EVENTS.tripStarted, { source: 'auto' });
    await setEventLogged(`auto trip started at ${Math.round(point.speedKmh)} km/h`);
  }
  await setStoredValue(AUTO_TRIP_KEY, step.nextState);
  if (step.nextState !== null) {
    await setTripPointAdded(step.nextState.startedAt, point);
    await setAutoActivityRefreshed(step.nextState);
  }
  return undefined;
};

TaskManager.defineTask<LocationTaskData>(LOCATION_TASK_NAME, async ({ data, error }) => {
  if (error) {
    return;
  }
  const points = data.locations.filter(getIsAccurate).map(getGeoPoint);
  await setLocationBatchLogged(data.locations, points.length);
  await points.reduce<Promise<undefined>>(async (previous, point) => {
    await previous;
    const manualState = await getManualTripState();
    return manualState === null ? setAutoPoint(point) : setManualPoint(manualState, point);
  }, Promise.resolve(undefined));
});
