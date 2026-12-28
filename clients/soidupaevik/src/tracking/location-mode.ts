import { AUTO_START_SPEED_KMH, LOCATION_DISTANCE_INTERVAL_METERS, MAX_PLAUSIBLE_SPEED_KMH, MAX_POINT_ACCURACY_METERS, METERS_PER_KM } from '../constants';
import { getDistanceMeters } from '../trips/geo';
import type { AutoTripState, GeoPoint } from '../trips/trip';

export type LocationMode = 'idle' | 'trip';

export type LocationAccuracyLevel = 'balanced' | 'high';

export type LocationActivity = 'other' | 'automotive';

export type LocationModeSettings = {
  accuracy: LocationAccuracyLevel;
  activity: LocationActivity;
  distanceIntervalMeters: number;
  isIndicatorShown: boolean;
};

export const IDLE_DISTANCE_INTERVAL_METERS = 200;
export const IDLE_MAX_ACCURACY_METERS = 250;
export const IDLE_MIN_JUMP_METERS = 300;
export const BACKFILL_MAX_GAP_MS = 10 * 60 * 1000;

const MS_PER_HOUR = 3600000;

export const getLocationModeSettings = (mode: LocationMode, isIndicatorShown: boolean): LocationModeSettings =>
  mode === 'idle'
    ? { accuracy: 'balanced', activity: 'other', distanceIntervalMeters: IDLE_DISTANCE_INTERVAL_METERS, isIndicatorShown: false }
    : { accuracy: 'high', activity: 'automotive', distanceIntervalMeters: LOCATION_DISTANCE_INTERVAL_METERS, isIndicatorShown };

export const getMaxAccuracyMeters = (mode: LocationMode): number => (mode === 'idle' ? IDLE_MAX_ACCURACY_METERS : MAX_POINT_ACCURACY_METERS);

export const getImpliedSpeedKmh = (from: GeoPoint, to: GeoPoint): number => {
  const hours = (to.recordedAt - from.recordedAt) / MS_PER_HOUR;
  if (hours <= 0) {
    return 0;
  }
  return getDistanceMeters(from, to) / METERS_PER_KM / hours;
};

const getIsJumpTripStart = (previous: GeoPoint, point: GeoPoint): boolean => {
  if (getDistanceMeters(previous, point) < IDLE_MIN_JUMP_METERS) {
    return false;
  }
  const impliedSpeedKmh = getImpliedSpeedKmh(previous, point);
  return impliedSpeedKmh >= AUTO_START_SPEED_KMH && impliedSpeedKmh <= MAX_PLAUSIBLE_SPEED_KMH;
};

export const getIsIdleTripStart = (previous: GeoPoint | null, point: GeoPoint): boolean => {
  if (point.speedKmh >= AUTO_START_SPEED_KMH) {
    return true;
  }
  return previous !== null && getIsJumpTripStart(previous, point);
};

const getIsBackfillable = (idlePoint: GeoPoint | null, point: GeoPoint): idlePoint is GeoPoint =>
  idlePoint !== null && point.recordedAt - idlePoint.recordedAt <= BACKFILL_MAX_GAP_MS && point.recordedAt >= idlePoint.recordedAt;

export const getBackfilledAutoState = (idlePoint: GeoPoint | null, point: GeoPoint): AutoTripState => {
  const start = getIsBackfillable(idlePoint, point) ? idlePoint : point;
  const distanceKm = getDistanceMeters(start, point) / METERS_PER_KM;
  return {
    startedAt: start.recordedAt,
    lastPointAt: point.recordedAt,
    lastMovingAt: point.recordedAt,
    distanceKm,
    maxSpeedKmh: Math.max(point.speedKmh, start === point ? 0 : Math.min(getImpliedSpeedKmh(start, point), MAX_PLAUSIBLE_SPEED_KMH)),
    startLatitude: start.latitude,
    startLongitude: start.longitude,
    lastLatitude: point.latitude,
    lastLongitude: point.longitude,
  };
};

export const getDesiredLocationMode = (isAlways: boolean, isTripActive: boolean): LocationMode | null => {
  if (isTripActive) {
    return 'trip';
  }
  return isAlways ? 'idle' : null;
};
