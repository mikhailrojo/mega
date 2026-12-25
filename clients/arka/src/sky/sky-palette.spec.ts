import { describe, expect, it } from 'vitest';
import {
  getGlowOpacity,
  getMixedColor,
  getSkyColors,
  getStars,
  getStarsOpacity,
  getClockMinute,
  getSolarMinute,
  getSunDayShare,
  getTimeFromSunDayShare,
  getSunElevation,
  SKY_KEYFRAMES,
} from './sky-palette';
import { DEFAULT_SUN_TIMES } from './sun-times';
import type { SunTimes } from './sun-times';

describe('getMixedColor', () => {
  it('returns the ends and the midpoint', () => {
    expect(getMixedColor('#000000', '#FFFFFF', 0)).toBe('#000000');
    expect(getMixedColor('#000000', '#FFFFFF', 1)).toBe('#FFFFFF');
    expect(getMixedColor('#000000', '#FF8000', 0.5)).toBe('#804000');
  });
});

describe('getSkyColors', () => {
  it('returns keyframe colors exactly at a keyframe', () => {
    expect(getSkyColors({ hour: 12, minute: 0 }, DEFAULT_SUN_TIMES)).toEqual(SKY_KEYFRAMES.at(4)?.colors);
  });

  it('returns night at midnight and just before it', () => {
    expect(getSkyColors({ hour: 0, minute: 0 }, DEFAULT_SUN_TIMES)).toEqual(['#070A1F', '#0E1238', '#1B1F4D']);
    expect(getSkyColors({ hour: 23, minute: 59 }, DEFAULT_SUN_TIMES).at(0)).toMatch(/^#[0-9A-F]{6}$/);
  });

  it('turns the horizon warm at dawn', () => {
    expect(getSkyColors({ hour: 6, minute: 30 }, DEFAULT_SUN_TIMES).at(2)).toBe('#FF8A3D');
  });
});

describe('getSunElevation', () => {
  it('is zero at 6:00, highest at noon and below the horizon at midnight', () => {
    expect(getSunElevation({ hour: 6, minute: 0 }, DEFAULT_SUN_TIMES)).toBeCloseTo(0);
    expect(getSunElevation({ hour: 12, minute: 0 }, DEFAULT_SUN_TIMES)).toBeCloseTo(1);
    expect(getSunElevation({ hour: 0, minute: 0 }, DEFAULT_SUN_TIMES)).toBeCloseTo(-1);
  });
});

describe('getSolarMinute', () => {
  const TALLINN_WINTER: SunTimes = { sunriseMinute: 9 * 60 + 18, sunsetMinute: 15 * 60 + 21 };

  it('keeps the clock as is for the default 6:00 to 18:00 day', () => {
    expect(getSolarMinute({ hour: 7, minute: 30 }, DEFAULT_SUN_TIMES)).toBeCloseTo(450);
    expect(getSolarMinute({ hour: 2, minute: 0 }, DEFAULT_SUN_TIMES)).toBeCloseTo(120);
  });

  it('maps a real sunrise, noon and sunset onto 6:00, 12:00 and 18:00', () => {
    expect(getSolarMinute({ hour: 9, minute: 18 }, TALLINN_WINTER)).toBeCloseTo(360);
    expect(getSolarMinute({ hour: 15, minute: 21 }, TALLINN_WINTER)).toBeCloseTo(1080);
    expect(getSunElevation({ hour: 12, minute: 19 }, TALLINN_WINTER)).toBeCloseTo(1, 2);
  });

  it('keeps 7:30 in a Tallinn winter before the dawn', () => {
    expect(getSunElevation({ hour: 7, minute: 30 }, TALLINN_WINTER)).toBeLessThan(0);
    expect(getStarsOpacity(getSunElevation({ hour: 7, minute: 30 }, TALLINN_WINTER))).toBeGreaterThan(0);
  });
});

describe('getClockMinute', () => {
  const TALLINN_WINTER: SunTimes = { sunriseMinute: 9 * 60 + 18, sunsetMinute: 15 * 60 + 21 };

  it('undoes getSolarMinute by day and by night', () => {
    [{ hour: 7, minute: 30 }, { hour: 12, minute: 0 }, { hour: 23, minute: 10 }].forEach((time) => {
      expect(getClockMinute(getSolarMinute(time, TALLINN_WINTER), TALLINN_WINTER)).toBeCloseTo(time.hour * 60 + time.minute);
    });
  });
});

describe('getTimeFromSunDayShare', () => {
  it('puts midnight at the edges and noon in the middle for the default day', () => {
    expect(getTimeFromSunDayShare(0, DEFAULT_SUN_TIMES, 5)).toEqual({ hour: 0, minute: 0 });
    expect(getTimeFromSunDayShare(0.5, DEFAULT_SUN_TIMES, 5)).toEqual({ hour: 12, minute: 0 });
    expect(getTimeFromSunDayShare(1, DEFAULT_SUN_TIMES, 5)).toEqual({ hour: 0, minute: 0 });
  });

  it('snaps to the minute step and matches getSunDayShare', () => {
    expect(getTimeFromSunDayShare(getSunDayShare({ hour: 7, minute: 31 }, DEFAULT_SUN_TIMES), DEFAULT_SUN_TIMES, 5)).toEqual({ hour: 7, minute: 30 });
  });
});

describe('getStars', () => {
  it('places a stable set of stars inside the unit square', () => {
    const stars = getStars(30);
    expect(stars).toEqual(getStars(30));
    stars.forEach((star) => {
      expect(star.x).toBeGreaterThanOrEqual(0);
      expect(star.x).toBeLessThan(1);
      expect(star.y).toBeGreaterThanOrEqual(0);
      expect(star.y).toBeLessThan(1);
    });
  });
});

describe('getStarsOpacity and getGlowOpacity', () => {
  it('shows stars only at night and the glow only near and above the horizon', () => {
    expect(getStarsOpacity(0.5)).toBe(0);
    expect(getStarsOpacity(-1)).toBe(1);
    expect(getGlowOpacity(-1)).toBe(0);
    expect(getGlowOpacity(0)).toBe(1);
  });
});
