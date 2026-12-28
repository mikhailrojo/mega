import { describe, expect, it } from 'vitest';
import { getDistanceMeters, getSegmentKm } from './geo';

const TALLINN = { latitude: 59.437, longitude: 24.7536, recordedAt: 0, speedKmh: 0 };
const TARTU = { latitude: 58.378, longitude: 26.729, recordedAt: 0, speedKmh: 0 };

describe('getDistanceMeters', () => {
  it('measures Tallinn to Tartu as about 163 km in a straight line', () => {
    expect(getDistanceMeters(TALLINN, TARTU) / 1000).toBeCloseTo(163.5, 0);
  });
});

describe('getSegmentKm', () => {
  it('ignores jitter shorter than five meters', () => {
    expect(getSegmentKm(TALLINN, { ...TALLINN, latitude: 59.43702, recordedAt: 1000 })).toBe(0);
  });

  it('ignores jumps faster than 200 km/h', () => {
    expect(getSegmentKm(TALLINN, { ...TARTU, recordedAt: 60000 })).toBe(0);
  });

  it('does not count a point that is older than the previous one', () => {
    expect(getSegmentKm({ ...TALLINN, recordedAt: 60000 }, { ...TALLINN, latitude: 59.446 })).toBe(0);
  });

  it('counts a plausible segment', () => {
    const nextPoint = { ...TALLINN, latitude: 59.446, recordedAt: 60000 };
    expect(getSegmentKm(TALLINN, nextPoint)).toBeCloseTo(1.0, 1);
  });
});
