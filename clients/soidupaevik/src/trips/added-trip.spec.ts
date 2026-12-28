import { describe, expect, it } from 'vitest';

import { getAddedTripKm, getApproximateRoadKm, getOdometerConflict, getOdometerShifts, getPreviousOdometerEnd } from './added-trip';
import type { Trip } from './trip';

const DAY = 86_400_000;
const BASE = Date.UTC(2026, 11, 1, 9);

const makeTrip = (id: number, day: number, odometerStart: number, odometerEnd: number, source: Trip['source'] = 'manual'): Trip => ({
  id,
  startedAt: BASE + day * DAY,
  endedAt: BASE + day * DAY + 3_600_000,
  distanceKm: odometerEnd - odometerStart,
  kind: 'work',
  source,
  purpose: '',
  comment: '',
  startLabel: '',
  endLabel: '',
  startLatitude: 0,
  startLongitude: 0,
  endLatitude: 0,
  endLongitude: 0,
  odometerStart,
  odometerEnd,
});

const TRIPS = [makeTrip(1, 1, 1000, 1020), makeTrip(2, 5, 1020, 1050), makeTrip(3, 9, 1050, 1060), makeTrip(4, 3, 99000, 99999, 'sample')];

describe('getPreviousOdometerEnd', () => {
  it('takes the end of the last real trip before the date', () => {
    expect(getPreviousOdometerEnd(TRIPS, BASE + 4 * DAY)).toBe(1020);
  });

  it('ignores sample trips', () => {
    expect(getPreviousOdometerEnd(TRIPS, BASE + 3.5 * DAY)).toBe(1020);
  });

  it('returns null before the first trip', () => {
    expect(getPreviousOdometerEnd(TRIPS, BASE)).toBeNull();
  });
});

describe('getOdometerConflict', () => {
  it('finds the overlap with the next trip', () => {
    const conflict = getOdometerConflict(TRIPS, BASE + 4 * DAY, 1048);
    expect(conflict?.nextTrip.id).toBe(2);
    expect(conflict?.overlapKm).toBe(28);
  });

  it('is null when the added trip fits', () => {
    expect(getOdometerConflict(TRIPS, BASE + 4 * DAY, 1020)).toBeNull();
  });

  it('is null when there is no later trip', () => {
    expect(getOdometerConflict(TRIPS, BASE + 20 * DAY, 2000)).toBeNull();
  });
});

describe('getOdometerShifts', () => {
  it('moves every later real trip by the same km, in date order', () => {
    const shifts = getOdometerShifts(TRIPS, BASE + 4 * DAY, 28);
    expect(shifts.map((shift) => [shift.trip.id, shift.odometerStart, shift.odometerEnd])).toEqual([
      [2, 1048, 1078],
      [3, 1078, 1088],
    ]);
  });
});

describe('getAddedTripKm', () => {
  it('uses the route distance, entered km or the odometer difference', () => {
    expect(getAddedTripKm('route', 28, 0, 0, 0)).toBe(28);
    expect(getAddedTripKm('km', null, 12.5, 0, 0)).toBe(12.5);
    expect(getAddedTripKm('odometer', null, 0, 1020, 1048)).toBe(28);
  });

  it('never returns negative km when the odometer end is lower', () => {
    expect(getAddedTripKm('odometer', null, 0, 1048, 1020)).toBe(0);
  });
});

describe('getApproximateRoadKm', () => {
  it('adds a quarter to the straight line', () => {
    expect(getApproximateRoadKm({ latitude: 59.437, longitude: 24.7536 }, { latitude: 58.378, longitude: 26.729 })).toBeCloseTo(204.4, 1);
  });
});
