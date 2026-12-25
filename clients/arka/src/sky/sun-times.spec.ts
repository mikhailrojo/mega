import { describe, expect, it } from 'vitest';
import { DEFAULT_SUN_TIMES, getSunTimes } from './sun-times';
import type { SunTimes } from './sun-times';
import { TIMEZONE_COORDINATES } from './timezone-coordinates';

const TALLINN = TIMEZONE_COORDINATES['Europe/Tallinn'] ?? { latitude: 59.44, longitude: 24.75 };
const MINUTE_TOLERANCE = 6;
const TALLINN_WINTER_OFFSET_MINUTES = 120;

const getTallinnSunTimes = (date: Date): SunTimes => {
  const { sunriseMinute, sunsetMinute } = getSunTimes(date, TALLINN);
  const deviceToTallinnMinutes = TALLINN_WINTER_OFFSET_MINUTES + date.getTimezoneOffset();
  return { sunriseMinute: sunriseMinute + deviceToTallinnMinutes, sunsetMinute: sunsetMinute + deviceToTallinnMinutes };
};

describe('getSunTimes', () => {
  it('puts the Tallinn winter solstice sunrise near 9:18 and sunset near 15:21 local time', () => {
    const { sunriseMinute, sunsetMinute } = getTallinnSunTimes(new Date(2026, 11, 21));
    expect(Math.abs(sunriseMinute - (9 * 60 + 18))).toBeLessThan(MINUTE_TOLERANCE);
    expect(Math.abs(sunsetMinute - (15 * 60 + 21))).toBeLessThan(MINUTE_TOLERANCE);
  });

  it('falls back to the default day during the polar night', () => {
    expect(getSunTimes(new Date(2026, 11, 21), { latitude: 78.22, longitude: 15.65 })).toEqual(DEFAULT_SUN_TIMES);
  });
});
