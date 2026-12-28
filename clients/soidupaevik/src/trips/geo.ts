import { MAX_PLAUSIBLE_SPEED_KMH, METERS_PER_KM, MIN_SEGMENT_METERS } from '../constants';
import type { GeoPoint } from './trip';

const EARTH_RADIUS_METERS = 6371000;
const MS_PER_HOUR = 3600000;

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

export const getDistanceMeters = (from: Pick<GeoPoint, 'latitude' | 'longitude'>, to: Pick<GeoPoint, 'latitude' | 'longitude'>): number => {
  const latitudeDelta = toRadians(to.latitude - from.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 + Math.cos(toRadians(from.latitude)) * Math.cos(toRadians(to.latitude)) * Math.sin(longitudeDelta / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(haversine));
};

export const getIsImpossibleJump = (from: GeoPoint, to: GeoPoint): boolean => {
  const hours = (to.recordedAt - from.recordedAt) / MS_PER_HOUR;
  return hours > 0 && getDistanceMeters(from, to) / METERS_PER_KM / hours > MAX_PLAUSIBLE_SPEED_KMH;
};

export const getSegmentKm = (from: GeoPoint, to: GeoPoint): number => {
  const meters = getDistanceMeters(from, to);
  if (meters < MIN_SEGMENT_METERS || to.recordedAt <= from.recordedAt || getIsImpossibleJump(from, to)) {
    return 0;
  }
  return meters / METERS_PER_KM;
};
