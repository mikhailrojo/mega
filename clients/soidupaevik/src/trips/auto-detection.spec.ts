import { describe, expect, it } from 'vitest';
import { getAutoStep, getIsRealTrip, getIsStale } from './auto-detection';
import type { GeoPoint } from './trip';

const getPoint = (minute: number, latitude: number, speedKmh: number): GeoPoint => ({
  latitude,
  longitude: 24.75,
  recordedAt: minute * 60000,
  speedKmh,
});

describe('getAutoStep', () => {
  it('does not start a trip while walking', () => {
    expect(getAutoStep(null, getPoint(0, 59.4, 6)).nextState).toBeNull();
  });

  it('starts a trip when the car goes faster than 15 km/h', () => {
    const step = getAutoStep(null, getPoint(0, 59.4, 40));
    expect(step.nextState?.startedAt).toBe(0);
    expect(step.isMoving).toBe(true);
  });

  it('adds distance while driving and keeps the moving time', () => {
    const started = getAutoStep(null, getPoint(0, 59.4, 40)).nextState;
    const step = getAutoStep(started, getPoint(1, 59.41, 50));
    expect(step.nextState?.distanceKm).toBeCloseTo(1.11, 1);
    expect(step.nextState?.lastMovingAt).toBe(60000);
  });

  it('finishes the trip after five minutes without movement and starts a new one', () => {
    const started = getAutoStep(null, getPoint(0, 59.4, 40)).nextState;
    const step = getAutoStep(started, getPoint(20, 59.5, 30));
    expect(step.finishedTrip?.startedAt).toBe(0);
    expect(step.nextState?.startedAt).toBe(20 * 60000);
  });
});

describe('getIsRealTrip and getIsStale', () => {
  it('treats a short slow trip as noise', () => {
    const started = getAutoStep(null, getPoint(0, 59.4, 16)).nextState;
    expect(started === null ? true : getIsRealTrip(started)).toBe(false);
  });

  it('marks a trip stale after five minutes', () => {
    const started = getAutoStep(null, getPoint(0, 59.4, 40)).nextState;
    expect(started === null ? false : getIsStale(started, 6 * 60000)).toBe(true);
  });
});
