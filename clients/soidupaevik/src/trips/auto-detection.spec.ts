import { describe, expect, it } from 'vitest';
import { getAutoStep, getAutoTripVerdict, getIsRealTrip, getIsStale } from './auto-detection';
import type { AutoTripState, GeoPoint } from './trip';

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

describe('getAutoTripVerdict', () => {
  const DRIVEN: AutoTripState = {
    startedAt: 0,
    lastPointAt: 0,
    lastMovingAt: 0,
    distanceKm: 3,
    maxSpeedKmh: 45,
    startLatitude: 59.4,
    startLongitude: 24.75,
    lastLatitude: 59.43,
    lastLongitude: 24.75,
  };

  it('keeps a trip of at least 1 km that went fast enough', () => {
    expect(getAutoTripVerdict(DRIVEN)).toBe('real');
  });

  it('drops a detected trip that never went fast', () => {
    expect(getAutoTripVerdict({ ...DRIVEN, maxSpeedKmh: 12 })).toBe('tooSlow');
  });

  it('drops a trip shorter than 1 km', () => {
    expect(getAutoTripVerdict({ ...DRIVEN, distanceKm: 0.4 })).toBe('tooShort');
  });
});

describe('getAutoStep without a known position', () => {
  it('takes the first real position when the trip has none yet', () => {
    const started = getAutoStep(null, getPoint(0, 59.4, 40)).nextState;
    const withoutPosition = started === null ? null : { ...started, startLatitude: 0, startLongitude: 0, lastLatitude: 0, lastLongitude: 0 };
    const first = getAutoStep(withoutPosition, getPoint(1, 59.41, 30)).nextState;
    expect(first?.distanceKm).toBe(0);
    expect(first?.startLatitude).toBe(59.41);
  });
});
