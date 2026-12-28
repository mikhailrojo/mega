import { DRIVING_JUMP_METERS, DRIVING_SPEED_KMH, LOCATION_DISTANCE_INTERVAL_METERS, METERS_PER_KM, TRIP_STOP_GAP_MS } from '../constants';
import { getDistanceMeters, getIsImpossibleJump, getSegmentKm } from './geo';
import type { GeoPoint, ManualTripState } from './trip';

export type StandstillVerdict = 'running' | 'finish' | 'checkPosition';

type LastPosition = Pick<ManualTripState, 'lastLatitude' | 'lastLongitude' | 'lastPointAt'>;

const getLastPoint = (state: LastPosition): GeoPoint | null =>
  state.lastLatitude === 0 && state.lastLongitude === 0
    ? null
    : { latitude: state.lastLatitude, longitude: state.lastLongitude, recordedAt: state.lastPointAt, speedKmh: 0 };

export const getMetersFromLast = (state: LastPosition, point: GeoPoint): number => {
  const lastPoint = getLastPoint(state);
  return lastPoint === null ? Infinity : getDistanceMeters(lastPoint, point);
};

export const getIsSamePlace = (state: LastPosition, point: GeoPoint): boolean => getMetersFromLast(state, point) < LOCATION_DISTANCE_INTERVAL_METERS;

const getIsDriving = (point: GeoPoint, segmentKm: number): boolean => point.speedKmh >= DRIVING_SPEED_KMH || segmentKm * METERS_PER_KM >= DRIVING_JUMP_METERS;

export const getManualStep = (state: ManualTripState, point: GeoPoint): ManualTripState => {
  const lastPoint = getLastPoint(state);
  const segmentKm = lastPoint === null || getIsSamePlace(state, point) ? 0 : getSegmentKm(lastPoint, point);
  const distanceKm = state.distanceKm + segmentKm;
  const isJump = lastPoint !== null && getIsImpossibleJump(lastPoint, point);
  const isPositionTaken = segmentKm > 0 || lastPoint === null || isJump;
  const isStartKept = (state.startLatitude !== 0 || state.startLongitude !== 0) && !(isJump && state.distanceKm === 0);
  return {
    ...state,
    distanceKm,
    lastLatitude: isPositionTaken ? point.latitude : state.lastLatitude,
    lastLongitude: isPositionTaken ? point.longitude : state.lastLongitude,
    lastPointAt: point.recordedAt,
    startLatitude: isStartKept ? state.startLatitude : point.latitude,
    startLongitude: isStartKept ? state.startLongitude : point.longitude,
    ...(getIsDriving(point, segmentKm) ? { lastMove: { at: point.recordedAt, distanceKm, latitude: point.latitude, longitude: point.longitude } } : {}),
  };
};

export const getStandstillVerdict = (state: ManualTripState, now: number, watchedSince: number): StandstillVerdict => {
  if (state.lastMove === undefined || state.endedAt !== undefined || now - state.lastMove.at <= TRIP_STOP_GAP_MS) {
    return 'running';
  }
  return now - Math.max(state.lastMove.at, watchedSince) > TRIP_STOP_GAP_MS ? 'finish' : 'checkPosition';
};

export const getHasDrivenAway = (state: ManualTripState, point: GeoPoint): boolean => getMetersFromLast(state, point) >= DRIVING_JUMP_METERS;

export const getBackdatedState = (state: ManualTripState): ManualTripState =>
  state.lastMove === undefined
    ? state
    : { ...state, distanceKm: state.lastMove.distanceKm, lastLatitude: state.lastMove.latitude, lastLongitude: state.lastMove.longitude, lastPointAt: state.lastMove.at };
