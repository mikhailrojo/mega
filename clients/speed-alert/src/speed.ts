import type * as Location from 'expo-location';

import { METERS_PER_SECOND_TO_KMH } from './constants';

export const getSpeedKmh = (location: Location.LocationObject): number | undefined => {
  const speedMetersPerSecond = location.coords.speed;
  if (speedMetersPerSecond === null || speedMetersPerSecond < 0) {
    return undefined;
  }
  return Math.round(speedMetersPerSecond * METERS_PER_SECOND_TO_KMH);
};
