import { getCalendars } from 'expo-localization';
import { DEFAULT_SUN_TIMES, getSunTimes } from './sun-times';
import type { SunTimes } from './sun-times';
import { TIMEZONE_COORDINATES } from './timezone-coordinates';

export const getLocalSunTimes = (date: Date): SunTimes => {
  const timeZone = getCalendars().at(0)?.timeZone;
  const coordinates = timeZone ? TIMEZONE_COORDINATES[timeZone] : undefined;
  return coordinates ? getSunTimes(date, coordinates) : DEFAULT_SUN_TIMES;
};
