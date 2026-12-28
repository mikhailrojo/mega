import { describe, expect, it } from 'vitest';
import { getDayGroups, getDefaultAddDay, getMonthSummary, getShiftedMonth } from './month';
import type { Trip } from './trip';

const getTrip = (day: number, distanceKm: number, kind: Trip['kind']): Trip => ({
  id: day,
  startedAt: new Date(2026, 11, day, 9).getTime(),
  endedAt: new Date(2026, 11, day, 10).getTime(),
  distanceKm,
  kind,
  source: 'auto',
  purpose: '',
  comment: '',
  startLabel: '',
  endLabel: '',
  startLatitude: 0,
  startLongitude: 0,
  endLatitude: 0,
  endLongitude: 0,
  odometerStart: 0,
  odometerEnd: 0,
});

const DECEMBER = { year: 2026, month: 11 };

describe('getMonthSummary', () => {
  it('counts every trip of the month except the ignored ones', () => {
    const summary = getMonthSummary([getTrip(2, 100, 'work'), getTrip(3, 50, 'personal'), getTrip(4, 20, 'pending')], DECEMBER, 0.5, 550);
    expect(summary.workKm).toBe(120);
    expect(summary.compensationEur).toBe(60);
    expect(summary.leftEur).toBe(490);
    expect(summary.workTrips).toBe(2);
    expect(summary.allTrips).toBe(3);
  });

  it('skips trips of other months', () => {
    const november = { ...getTrip(5, 40, 'work'), startedAt: new Date(2026, 10, 5, 9).getTime() };
    const summary = getMonthSummary([november, getTrip(2, 10, 'work')], DECEMBER, 0.5, 550);
    expect(summary.workKm).toBe(10);
    expect(summary.allTrips).toBe(1);
  });

  it('caps the compensation at 550 euros', () => {
    const summary = getMonthSummary([getTrip(2, 1300, 'work')], DECEMBER, 0.5, 550);
    expect(summary.compensationEur).toBe(550);
    expect(summary.uncappedEur).toBe(650);
    expect(summary.limitShare).toBe(1);
  });
});

describe('getMonthSummary without a limit', () => {
  it('pays every counted kilometre and has no limit left', () => {
    const summary = getMonthSummary([getTrip(2, 1300, 'work')], DECEMBER, 0.55, null);
    expect(summary.compensationEur).toBeCloseTo(715);
    expect(summary.leftEur).toBeNull();
    expect(summary.limitShare).toBeNull();
  });
});

describe('getShiftedMonth', () => {
  it('moves across the year boundary', () => {
    expect(getShiftedMonth(DECEMBER, 1)).toEqual({ year: 2027, month: 0 });
  });
});

describe('getDayGroups', () => {
  it('groups trips by day, newest day and newest trip first', () => {
    const morning = getTrip(3, 10, 'work');
    const evening = { ...getTrip(3, 5, 'work'), id: 30, startedAt: new Date(2026, 11, 3, 18).getTime() };
    const groups = getDayGroups([getTrip(1, 7, 'work'), morning, evening]);
    expect(groups.map((group) => group.trips.map((trip) => trip.id))).toEqual([[30, 3], [1]]);
    expect(groups.at(0)?.dayStart).toBe(new Date(2026, 11, 3).getTime());
  });

  it('returns nothing for no trips', () => {
    expect(getDayGroups([])).toEqual([]);
  });
});

describe('getDefaultAddDay', () => {
  it('uses today for the current month', () => {
    const now = new Date(2026, 11, 28, 9).getTime();
    expect(getDefaultAddDay({ year: 2026, month: 11 }, now)).toBe(now);
  });

  it('uses the first day of another month', () => {
    const now = new Date(2026, 11, 28, 9).getTime();
    expect(new Date(getDefaultAddDay({ year: 2026, month: 10 }, now)).getDate()).toBe(1);
  });
});
