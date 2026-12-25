import { describe, expect, it } from 'vitest';
import { getAuroraOpacity, getMoonShadowShift, getRayHeights, RAY_PATTERN } from './widget-scene';

describe('getMoonShadowShift', () => {
  it('covers the whole disc at new moon and moves the shadow away at full moon', () => {
    expect(Math.abs(getMoonShadowShift(0))).toBe(0);
    expect(Math.abs(getMoonShadowShift(0.5))).toBe(2);
  });

  it('keeps the shadow on the left while waxing and on the right while waning', () => {
    expect(getMoonShadowShift(0.2)).toBeLessThan(0);
    expect(getMoonShadowShift(0.8)).toBeGreaterThan(0);
  });
});

describe('getAuroraOpacity', () => {
  it('keeps the band faint on quiet nights', () => {
    expect(getAuroraOpacity(5)).toBe(0.18);
  });

  it('brightens the band as the chance grows', () => {
    expect(getAuroraOpacity(90)).toBeGreaterThan(getAuroraOpacity(50));
    expect(getAuroraOpacity(100)).toBe(0.9);
  });
});

describe('getRayHeights', () => {
  it('returns one height per ray in the pattern', () => {
    expect(getRayHeights(50)).toHaveLength(RAY_PATTERN.length);
  });

  it('raises the curtain as the chance grows', () => {
    const quietTallest = Math.max(...getRayHeights(5));
    const likelyTallest = Math.max(...getRayHeights(90));
    expect(likelyTallest).toBeGreaterThan(quietTallest);
    expect(likelyTallest).toBeLessThanOrEqual(110);
  });
});
