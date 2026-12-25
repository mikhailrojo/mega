import { describe, expect, it } from 'vitest';

import { TRIP_GAP_MS } from '../constants';
import type { TripPoint } from './trip';
import { getOverspeedPeaks, getSpeedSegments, getTripCamera, getTripId } from './trip-analysis';

const LIMIT_KMH = 60;
const STARTED_AT = 1_000_000;

const getPoint = (index: number, speedKmh: number, isOver: boolean): TripPoint => ({
  tripId: STARTED_AT,
  recordedAt: STARTED_AT + index * 1000,
  latitude: 59.43 + index * 0.001,
  longitude: 24.75 + index * 0.001,
  speedKmh,
  limitKmh: LIMIT_KMH,
  isOver,
});

describe('getTripId', () => {
  it('starts a new trip when there is no previous point', () => {
    expect(getTripId(undefined, STARTED_AT)).toBe(STARTED_AT);
  });

  it('continues the trip after a short pause', () => {
    expect(getTripId({ tripId: STARTED_AT, recordedAt: STARTED_AT }, STARTED_AT + TRIP_GAP_MS)).toBe(STARTED_AT);
  });

  it('starts a new trip after a long pause', () => {
    const recordedAt = STARTED_AT + TRIP_GAP_MS + 1;
    expect(getTripId({ tripId: STARTED_AT, recordedAt: STARTED_AT }, recordedAt)).toBe(recordedAt);
  });
});

describe('getSpeedSegments', () => {
  it('returns nothing for an empty trip', () => {
    expect(getSpeedSegments([])).toEqual([]);
  });

  it('splits the trip where the speed crosses the limit and joins the segments', () => {
    const points = [getPoint(0, 50, false), getPoint(1, 55, false), getPoint(2, 70, true), getPoint(3, 50, false)];
    const segments = getSpeedSegments(points);
    expect(segments.map((segment) => segment.isOver)).toEqual([false, true, false]);
    expect(segments.map((segment) => segment.points.map((point) => point.speedKmh))).toEqual([[50, 55], [55, 70], [70, 50]]);
  });
});

describe('getOverspeedPeaks', () => {
  it('returns the fastest point of every overspeed episode', () => {
    const points = [
      getPoint(0, 80, false),
      getPoint(1, 65, true),
      getPoint(2, 78, true),
      getPoint(3, 50, false),
      getPoint(4, 90, true),
    ];
    expect(getOverspeedPeaks(points).map((point) => point.speedKmh)).toEqual([78, 90]);
  });

  it('returns nothing when the limit was never exceeded', () => {
    expect(getOverspeedPeaks([getPoint(0, 40, false), getPoint(1, 50, false)])).toEqual([]);
  });
});

describe('getTripCamera', () => {
  it('returns nothing for an empty trip', () => {
    expect(getTripCamera([])).toBeUndefined();
  });

  it('centres on the trip and zooms out for longer trips', () => {
    const shortTrip = [getPoint(0, 50, false), getPoint(1, 50, false)];
    const longTrip = [getPoint(0, 50, false), getPoint(100, 50, false)];
    const shortCamera = getTripCamera(shortTrip);
    const longCamera = getTripCamera(longTrip);
    expect(longCamera?.latitude).toBeCloseTo(59.48);
    expect(longCamera?.longitude).toBeCloseTo(24.8);
    expect(longCamera?.zoom).toBeLessThan(shortCamera?.zoom ?? 0);
  });

  it('uses the closest zoom for a single point', () => {
    expect(getTripCamera([getPoint(0, 50, false)])?.zoom).toBe(16);
  });
});
