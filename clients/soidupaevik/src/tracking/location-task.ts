import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';

import { ANALYTICS_EVENTS, track } from '../analytics/track';
import { LOCATION_TASK_NAME, MOVING_SPEED_KMH, METERS_PER_SECOND_TO_KMH } from '../constants';
import { setStoredValue, setTripPointAdded } from '../storage/database';
import { getAutoStep, getIsStale } from '../trips/auto-detection';
import { getIsSamePlace, getManualStep } from '../trips/standstill';
import type { GeoPoint, ManualTripState } from '../trips/trip';
import { AUTO_TRIP_KEY, getAutoTripState, getManualTripState, MANUAL_TRIP_KEY, setAutoActivityRefreshed, setFinishedAutoTrip, setManualActivityRefreshed } from '../trips/trip-service';
import { setEventLogged } from '../diagnostics/event-log';
import { getLastLocation, setLocationBatchStored } from '../diagnostics/location-stats';
import { getBackfilledAutoState, getIsIdleTripStart, getMaxAccuracyMeters, type LocationMode } from './location-mode';
import { getLastIdlePoint, getStoredLocationMode, setLastIdlePoint } from './location-mode-store';
import { setManualStandstillChecked } from './standstill-check';
import { getQueued } from './trip-queue';
import { setIdleModeResumed, setLocationModeStarted } from './tracking';

type LocationTaskData = {
  locations: Location.LocationObject[];
};

const getGeoPoint = (location: Location.LocationObject): GeoPoint => ({
  latitude: location.coords.latitude,
  longitude: location.coords.longitude,
  recordedAt: Math.round(location.timestamp),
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

const getIsAccurate = (mode: LocationMode) => (location: Location.LocationObject): boolean => (location.coords.accuracy ?? Infinity) <= getMaxAccuracyMeters(mode);

const setManualPoint = async (state: ManualTripState, point: GeoPoint): Promise<undefined> => {
  if (state.endedAt !== undefined) {
    return undefined;
  }
  const nextState = getManualStep(state, point);
  await setStoredValue(MANUAL_TRIP_KEY, nextState);
  if (!getIsSamePlace(state, point)) {
    await setTripPointAdded(state.startedAt, point);
    await setManualActivityRefreshed(nextState);
  }
  return undefined;
};

const setIdlePoint = async (point: GeoPoint): Promise<undefined> => {
  const idlePoint = await getLastIdlePoint();
  if (!getIsIdleTripStart(idlePoint, point)) {
    await setLastIdlePoint(point);
    return undefined;
  }
  const state = getBackfilledAutoState(idlePoint, point);
  await setStoredValue(AUTO_TRIP_KEY, state);
  if (state.startedAt !== point.recordedAt && idlePoint !== null) {
    await setTripPointAdded(state.startedAt, idlePoint);
  }
  await setTripPointAdded(state.startedAt, point);
  track(ANALYTICS_EVENTS.tripStarted, { source: 'auto' });
  await setEventLogged(`auto trip started from idle at ${Math.round(state.maxSpeedKmh)} km/h, backfilled ${state.distanceKm.toFixed(2)} km`);
  await setLocationModeStarted('trip', false, 'auto trip detected');
  await setAutoActivityRefreshed(state);
  return undefined;
};

const setAutoPoint = async (point: GeoPoint, mode: LocationMode): Promise<undefined> => {
  const state = await getAutoTripState();
  if (state === null && mode === 'idle') {
    return setIdlePoint(point);
  }
  if (state !== null && point.speedKmh < MOVING_SPEED_KMH && !getIsStale(state, point.recordedAt) && getIsSamePlace(state, point)) {
    return undefined;
  }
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
    return undefined;
  }
  return mode === 'trip' ? setIdleModeResumed('auto trip ended') : undefined;
};

const setLocationsHandled = async (locations: Location.LocationObject[]): Promise<undefined> => {
  const mode = (await getStoredLocationMode())?.mode ?? 'trip';
  const points = locations.filter(getIsAccurate(mode)).map(getGeoPoint);
  await setLocationBatchLogged(locations, points.length);
  await points.reduce<Promise<undefined>>(async (previous, point) => {
    await previous;
    const manualState = await getManualTripState();
    const currentMode = (await getStoredLocationMode())?.mode ?? 'trip';
    return manualState === null ? setAutoPoint(point, currentMode) : setManualPoint(manualState, point);
  }, Promise.resolve(undefined));
  return setManualStandstillChecked(Date.now());
};

TaskManager.defineTask<LocationTaskData>(LOCATION_TASK_NAME, async ({ data, error }) => {
  if (error) {
    return;
  }
  await getQueued(() => setLocationsHandled(data.locations));
});
