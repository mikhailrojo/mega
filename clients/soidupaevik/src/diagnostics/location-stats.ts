import { getStoredValue, setStoredValue } from '../storage/database';
import { getDayKey, getPointsTodayAdded, type PointsToday } from './points-counter';

const LAST_LOCATION_KEY = 'diagnostics-last-location';
const POINTS_TODAY_KEY = 'diagnostics-points-today';

export type LastLocation = {
  at: number;
  speedKmh: number;
  accuracyMeters: number;
};

export const getLastLocation = (): Promise<LastLocation | null> => getStoredValue<LastLocation>(LAST_LOCATION_KEY);

export const getPointsToday = async (now: number): Promise<number> => {
  const pointsToday = await getStoredValue<PointsToday>(POINTS_TODAY_KEY);
  return pointsToday !== null && pointsToday.day === getDayKey(now) ? pointsToday.count : 0;
};

export const setLocationBatchStored = async (lastLocation: LastLocation, pointsCount: number): Promise<undefined> => {
  await setStoredValue(LAST_LOCATION_KEY, lastLocation);
  const current = await getStoredValue<PointsToday>(POINTS_TODAY_KEY);
  await setStoredValue(POINTS_TODAY_KEY, getPointsTodayAdded(current, getDayKey(lastLocation.at), pointsCount));
  return undefined;
};
