import { AUTO_START_SPEED_KMH, AUTO_STOP_GAP_MS, MIN_AUTO_TRIP_KM, MIN_AUTO_TRIP_MAX_SPEED_KMH, MOVING_SPEED_KMH } from '../constants';
import { getSegmentKm } from './geo';
import type { AutoTripState, GeoPoint } from './trip';

export type AutoStep = {
  nextState: AutoTripState | null;
  finishedTrip: AutoTripState | null;
  isMoving: boolean;
};

const getStartedState = (point: GeoPoint): AutoTripState => ({
  startedAt: point.recordedAt,
  lastPointAt: point.recordedAt,
  lastMovingAt: point.recordedAt,
  distanceKm: 0,
  maxSpeedKmh: point.speedKmh,
  startLatitude: point.latitude,
  startLongitude: point.longitude,
  lastLatitude: point.latitude,
  lastLongitude: point.longitude,
  notificationId: '',
});

export const getIsStale = (state: AutoTripState, now: number): boolean => now - state.lastMovingAt > AUTO_STOP_GAP_MS;

export const getIsRealTrip = (state: AutoTripState): boolean =>
  state.distanceKm >= MIN_AUTO_TRIP_KM && state.maxSpeedKmh >= MIN_AUTO_TRIP_MAX_SPEED_KMH;

export const getAutoStep = (state: AutoTripState | null, point: GeoPoint): AutoStep => {
  const isFast = point.speedKmh >= AUTO_START_SPEED_KMH;
  if (state === null) {
    return { nextState: isFast ? getStartedState(point) : null, finishedTrip: null, isMoving: isFast };
  }
  if (getIsStale(state, point.recordedAt)) {
    return { nextState: isFast ? getStartedState(point) : null, finishedTrip: state, isMoving: isFast };
  }
  const isMoving = point.speedKmh >= MOVING_SPEED_KMH;
  const segmentKm = getSegmentKm(
    { latitude: state.lastLatitude, longitude: state.lastLongitude, recordedAt: state.lastPointAt, speedKmh: 0 },
    point,
  );
  return {
    nextState: {
      ...state,
      lastPointAt: point.recordedAt,
      lastMovingAt: isMoving ? point.recordedAt : state.lastMovingAt,
      distanceKm: state.distanceKm + segmentKm,
      maxSpeedKmh: Math.max(state.maxSpeedKmh, point.speedKmh),
      lastLatitude: segmentKm > 0 ? point.latitude : state.lastLatitude,
      lastLongitude: segmentKm > 0 ? point.longitude : state.lastLongitude,
    },
    finishedTrip: null,
    isMoving,
  };
};
