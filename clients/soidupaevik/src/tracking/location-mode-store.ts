import { getStoredValue, setStoredValue } from '../storage/database';
import type { GeoPoint } from '../trips/trip';
import type { LocationMode } from './location-mode';

const LOCATION_MODE_KEY = 'location-mode';
const LAST_IDLE_POINT_KEY = 'last-idle-point';

export type StoredLocationMode = {
  mode: LocationMode;
  since: number;
};

export const getStoredLocationMode = (): Promise<StoredLocationMode | null> => getStoredValue<StoredLocationMode>(LOCATION_MODE_KEY);

export const setStoredLocationMode = (stored: StoredLocationMode | null): Promise<undefined> => setStoredValue(LOCATION_MODE_KEY, stored);

export const getLastIdlePoint = (): Promise<GeoPoint | null> => getStoredValue<GeoPoint>(LAST_IDLE_POINT_KEY);

export const setLastIdlePoint = (point: GeoPoint | null): Promise<undefined> => setStoredValue(LAST_IDLE_POINT_KEY, point);
