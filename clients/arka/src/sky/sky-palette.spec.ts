import { describe, expect, it } from 'vitest';
import {
  getGlowOpacity,
  getMixedColor,
  getSkyColors,
  getStars,
  getStarsOpacity,
  getSunElevation,
  SKY_KEYFRAMES,
} from './sky-palette';

describe('getMixedColor', () => {
  it('returns the ends and the midpoint', () => {
    expect(getMixedColor('#000000', '#FFFFFF', 0)).toBe('#000000');
    expect(getMixedColor('#000000', '#FFFFFF', 1)).toBe('#FFFFFF');
    expect(getMixedColor('#000000', '#FF8000', 0.5)).toBe('#804000');
  });
});

describe('getSkyColors', () => {
  it('returns keyframe colors exactly at a keyframe', () => {
    expect(getSkyColors({ hour: 12, minute: 0 })).toEqual(SKY_KEYFRAMES.at(4)?.colors);
  });

  it('returns night at midnight and just before it', () => {
    expect(getSkyColors({ hour: 0, minute: 0 })).toEqual(['#070A1F', '#0E1238', '#1B1F4D']);
    expect(getSkyColors({ hour: 23, minute: 59 }).at(0)).toMatch(/^#[0-9A-F]{6}$/);
  });

  it('turns the horizon warm at dawn', () => {
    expect(getSkyColors({ hour: 6, minute: 30 }).at(2)).toBe('#FF8A3D');
  });
});

describe('getSunElevation', () => {
  it('is zero at 6:00, highest at noon and below the horizon at midnight', () => {
    expect(getSunElevation({ hour: 6, minute: 0 })).toBeCloseTo(0);
    expect(getSunElevation({ hour: 12, minute: 0 })).toBeCloseTo(1);
    expect(getSunElevation({ hour: 0, minute: 0 })).toBeCloseTo(-1);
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
