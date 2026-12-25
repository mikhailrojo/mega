import { HOURS_PER_DAY, MINUTES_PER_HOUR } from '../constants';
import type { Coordinates } from './timezone-coordinates';

export type SunTimes = { sunriseMinute: number; sunsetMinute: number };

export const DEFAULT_SUN_TIMES: SunTimes = { sunriseMinute: 6 * MINUTES_PER_HOUR, sunsetMinute: 18 * MINUTES_PER_HOUR };

const MINUTES_PER_DAY = HOURS_PER_DAY * MINUTES_PER_HOUR;
const DAYS_PER_YEAR = 365;
const SOLAR_NOON_UTC_MINUTE = 720;
const MINUTES_PER_LONGITUDE_DEGREE = 4;
const SUNRISE_ZENITH_DEGREES = 90.833;
const DEGREES_PER_RADIAN = 180 / Math.PI;
const MILLISECONDS_PER_DAY = 86400000;

const getRadians = (degrees: number): number => degrees / DEGREES_PER_RADIAN;

const getDayOfYear = (date: Date): number =>
  Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(date.getFullYear(), 0, 1)) / MILLISECONDS_PER_DAY) + 1;

const getEquationOfTimeMinutes = (yearAngle: number): number =>
  229.18 *
  (0.000075 +
    0.001868 * Math.cos(yearAngle) -
    0.032077 * Math.sin(yearAngle) -
    0.014615 * Math.cos(2 * yearAngle) -
    0.040849 * Math.sin(2 * yearAngle));

const getDeclination = (yearAngle: number): number =>
  0.006918 -
  0.399912 * Math.cos(yearAngle) +
  0.070257 * Math.sin(yearAngle) -
  0.006758 * Math.cos(2 * yearAngle) +
  0.000907 * Math.sin(2 * yearAngle) -
  0.002697 * Math.cos(3 * yearAngle) +
  0.00148 * Math.sin(3 * yearAngle);

const getWrappedMinute = (minute: number): number => ((minute % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;

export const getSunTimes = (date: Date, { latitude, longitude }: Coordinates): SunTimes => {
  const yearAngle = ((2 * Math.PI) / DAYS_PER_YEAR) * (getDayOfYear(date) - 1);
  const declination = getDeclination(yearAngle);
  const latitudeRadians = getRadians(latitude);
  const hourAngleCosine =
    Math.cos(getRadians(SUNRISE_ZENITH_DEGREES)) / (Math.cos(latitudeRadians) * Math.cos(declination)) -
    Math.tan(latitudeRadians) * Math.tan(declination);
  if (Math.abs(hourAngleCosine) > 1) {
    return DEFAULT_SUN_TIMES;
  }
  const hourAngleDegrees = Math.acos(hourAngleCosine) * DEGREES_PER_RADIAN;
  const solarNoonMinute =
    SOLAR_NOON_UTC_MINUTE - MINUTES_PER_LONGITUDE_DEGREE * longitude - getEquationOfTimeMinutes(yearAngle) - date.getTimezoneOffset();
  const halfDayMinutes = MINUTES_PER_LONGITUDE_DEGREE * hourAngleDegrees;
  return {
    sunriseMinute: getWrappedMinute(Math.round(solarNoonMinute - halfDayMinutes)),
    sunsetMinute: getWrappedMinute(Math.round(solarNoonMinute + halfDayMinutes)),
  };
};
