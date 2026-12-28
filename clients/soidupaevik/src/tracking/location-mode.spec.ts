import { describe, expect, it } from 'vitest';

import type { GeoPoint } from '../trips/trip';
import {
  BACKFILL_MAX_GAP_MS,
  getBackfilledAutoState,
  getDesiredLocationMode,
  getImpliedSpeedKmh,
  getIsIdleTripStart,
  getLocationModeSettings,
  getMaxAccuracyMeters,
  IDLE_DISTANCE_INTERVAL_METERS,
  IDLE_MAX_ACCURACY_METERS,
} from './location-mode';

const MINUTE_MS = 60000;
const LATITUDE_PER_KM = 1 / 111.2;

const getPoint = (minute: number, kmNorth: number, speedKmh = 0): GeoPoint => ({
  latitude: 59.4 + kmNorth * LATITUDE_PER_KM,
  longitude: 24.75,
  recordedAt: minute * MINUTE_MS,
  speedKmh,
});

describe('getLocationModeSettings', () => {
  it('uses battery-saving settings without the indicator when idle', () => {
    expect(getLocationModeSettings('idle', true)).toEqual({ accuracy: 'balanced', activity: 'other', distanceIntervalMeters: IDLE_DISTANCE_INTERVAL_METERS, isIndicatorShown: false });
  });

  it('uses precise automotive settings during a trip and keeps the indicator choice', () => {
    expect(getLocationModeSettings('trip', true)).toMatchObject({ accuracy: 'high', activity: 'automotive', isIndicatorShown: true });
    expect(getLocationModeSettings('trip', false).isIndicatorShown).toBe(false);
  });

  it('accepts coarser points while idle', () => {
    expect(getMaxAccuracyMeters('idle')).toBe(IDLE_MAX_ACCURACY_METERS);
    expect(getMaxAccuracyMeters('trip')).toBeLessThan(IDLE_MAX_ACCURACY_METERS);
  });
});

describe('getDesiredLocationMode', () => {
  it('is precise during any trip and idle without a trip only with «Always»', () => {
    expect(getDesiredLocationMode(true, true)).toBe('trip');
    expect(getDesiredLocationMode(false, true)).toBe('trip');
    expect(getDesiredLocationMode(true, false)).toBe('idle');
    expect(getDesiredLocationMode(false, false)).toBeNull();
  });
});

describe('getIsIdleTripStart', () => {
  it('starts when the reported speed is a driving speed', () => {
    expect(getIsIdleTripStart(null, getPoint(0, 0, 40))).toBe(true);
  });

  it('starts when the position jumped fast enough even without a speed value', () => {
    expect(getImpliedSpeedKmh(getPoint(0, 0), getPoint(1, 1))).toBeCloseTo(60, 0);
    expect(getIsIdleTripStart(getPoint(0, 0), getPoint(1, 1))).toBe(true);
  });

  it('ignores walking and small jitter', () => {
    expect(getIsIdleTripStart(getPoint(0, 0), getPoint(10, 0.8))).toBe(false);
    expect(getIsIdleTripStart(getPoint(0, 0), getPoint(0.1, 0.2))).toBe(false);
  });

  it('ignores impossible jumps', () => {
    expect(getIsIdleTripStart(getPoint(0, 0), getPoint(1, 20))).toBe(false);
  });
});

describe('getBackfilledAutoState', () => {
  it('starts the trip at the last idle point and counts the straight distance to the first point', () => {
    const state = getBackfilledAutoState(getPoint(0, 0), getPoint(1, 1, 40));
    expect(state.startedAt).toBe(0);
    expect(state.startLatitude).toBeCloseTo(59.4, 5);
    expect(state.distanceKm).toBeCloseTo(1, 1);
    expect(state.maxSpeedKmh).toBeGreaterThanOrEqual(40);
  });

  it('starts at the detected point when the idle point is too old', () => {
    const lateMinute = BACKFILL_MAX_GAP_MS / MINUTE_MS + 5;
    const state = getBackfilledAutoState(getPoint(0, 0), getPoint(lateMinute, 1, 40));
    expect(state.startedAt).toBe(lateMinute * MINUTE_MS);
    expect(state.distanceKm).toBe(0);
  });

  it('starts at the detected point when there is no idle point', () => {
    expect(getBackfilledAutoState(null, getPoint(3, 1, 30)).distanceKm).toBe(0);
  });
});
