import { describe, expect, it } from 'vitest';

import { getBackdatedState, getHasDrivenAway, getManualStep, getStandstillVerdict } from './standstill';
import type { GeoPoint, ManualTripState } from './trip';

const MINUTE = 60000;
const START = 1_000_000;
const STATE: ManualTripState = {
  startedAt: START,
  odometerStart: 45000,
  distanceKm: 0,
  purpose: '',
  startLatitude: 59.4,
  startLongitude: 24.7,
  lastLatitude: 59.4,
  lastLongitude: 24.7,
  lastPointAt: START,
  isCarTrip: false,
};

const getPoint = (minute: number, latitude: number, speedKmh: number): GeoPoint => ({ latitude, longitude: 24.7, recordedAt: START + minute * MINUTE, speedKmh });

const DRIVEN = [getPoint(1, 59.41, 50), getPoint(3, 59.43, 50)].reduce(getManualStep, STATE);

describe('getManualStep', () => {
  it('ignores GPS jitter while the car stands', () => {
    const standing = [getPoint(4, 59.4301, 0), getPoint(5, 59.43, 1)].reduce(getManualStep, DRIVEN);
    expect(standing.distanceKm).toBe(DRIVEN.distanceKm);
    expect(standing.lastMove?.at).toBe(START + 3 * MINUTE);
  });

  it('takes the first point as the start when the position was unknown', () => {
    const unknown = { ...STATE, startLatitude: 0, startLongitude: 0, lastLatitude: 0, lastLongitude: 0 };
    const stepped = getManualStep(unknown, getPoint(1, 59.41, 0));
    expect(stepped.startLatitude).toBe(59.41);
    expect(stepped.distanceKm).toBe(0);
    expect(stepped.lastMove).toBeUndefined();
  });

  it('keeps counting after a GPS jump instead of getting stuck', () => {
    const jumped = getManualStep(DRIVEN, getPoint(3.05, 59.5, 50));
    const drivenOn = [getPoint(4, 59.51, 50), getPoint(5, 59.52, 50)].reduce(getManualStep, jumped);
    expect(jumped.distanceKm).toBe(DRIVEN.distanceKm);
    expect(drivenOn.distanceKm - DRIVEN.distanceKm).toBeCloseTo(2.22, 1);
  });

  it('moves the start when the first known position was outdated', () => {
    const stepped = getManualStep(STATE, getPoint(0.05, 59.5, 50));
    expect(stepped.startLatitude).toBe(59.5);
    expect(stepped.distanceKm).toBe(0);
  });

  it('treats a big jump after a gap as driving even without speed', () => {
    expect(getManualStep(DRIVEN, getPoint(30, 59.6, 0)).lastMove?.at).toBe(START + 30 * MINUTE);
  });
});

describe('getStandstillVerdict', () => {
  it('finishes after ten minutes without driving', () => {
    expect(getStandstillVerdict(DRIVEN, START + 12 * MINUTE, START)).toBe('running');
    expect(getStandstillVerdict(DRIVEN, START + 14 * MINUTE, START)).toBe('finish');
  });

  it('asks for the position when the app was not alive during the gap', () => {
    expect(getStandstillVerdict(DRIVEN, START + 40 * MINUTE, START + 39 * MINUTE)).toBe('checkPosition');
    expect(getStandstillVerdict(DRIVEN, START + 50 * MINUTE, START + 39 * MINUTE)).toBe('finish');
  });

  it('never finishes a trip that has not moved yet or is already ended', () => {
    expect(getStandstillVerdict(STATE, START + 60 * MINUTE, START)).toBe('running');
    expect(getStandstillVerdict({ ...DRIVEN, endedAt: START }, START + 60 * MINUTE, START)).toBe('running');
  });
});

describe('getBackdatedState', () => {
  it('drops the walk from the car', () => {
    const walked = [getPoint(5, 59.4305, 4), getPoint(7, 59.4315, 5)].reduce(getManualStep, DRIVEN);
    expect(walked.distanceKm).toBeGreaterThan(DRIVEN.distanceKm);
    const backdated = getBackdatedState(walked);
    expect(backdated.distanceKm).toBe(DRIVEN.distanceKm);
    expect(backdated.lastLatitude).toBe(59.43);
    expect(backdated.lastPointAt).toBe(START + 3 * MINUTE);
  });
});

describe('getHasDrivenAway', () => {
  it('tells parking from driving on while the app was closed', () => {
    expect(getHasDrivenAway(DRIVEN, getPoint(40, 59.4305, 0))).toBe(false);
    expect(getHasDrivenAway(DRIVEN, getPoint(40, 59.6, 0))).toBe(true);
  });
});
