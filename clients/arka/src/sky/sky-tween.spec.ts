import { describe, expect, it } from 'vitest';
import { getEasedProgress, getTimeFromMinute, getTweenedMinute } from './sky-tween';

describe('getTweenedMinute', () => {
  it('moves between two times of the same day', () => {
    expect(getTweenedMinute(420, 540, 0)).toBe(420);
    expect(getTweenedMinute(420, 540, 0.5)).toBe(480);
    expect(getTweenedMinute(420, 540, 1)).toBe(540);
  });

  it('goes the short way through midnight', () => {
    expect(getTweenedMinute(1410, 30, 0.5)).toBe(0);
    expect(getTweenedMinute(30, 1410, 0.5)).toBe(0);
  });
});

describe('getEasedProgress', () => {
  it('starts at 0, ends at 1 and slows down towards the end', () => {
    expect(getEasedProgress(0)).toBe(0);
    expect(getEasedProgress(1)).toBe(1);
    expect(getEasedProgress(0.5)).toBeGreaterThan(0.5);
  });
});

describe('getTimeFromMinute', () => {
  it('keeps fractional minutes', () => {
    expect(getTimeFromMinute(450.5)).toEqual({ hour: 7, minute: 30.5 });
  });
});
