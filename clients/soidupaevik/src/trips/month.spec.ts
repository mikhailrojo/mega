import { describe, expect, it } from 'vitest';
import { getMonthSummary, getShiftedMonth } from './month';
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
  it('counts only work trips of the month', () => {
    const summary = getMonthSummary([getTrip(2, 100, 'work'), getTrip(3, 50, 'personal'), getTrip(4, 20, 'pending')], DECEMBER, 0.5);
    expect(summary.workKm).toBe(100);
    expect(summary.compensationEur).toBe(50);
    expect(summary.leftEur).toBe(500);
  });

  it('caps the compensation at 550 euros', () => {
    const summary = getMonthSummary([getTrip(2, 1300, 'work')], DECEMBER, 0.5);
    expect(summary.compensationEur).toBe(550);
    expect(summary.uncappedEur).toBe(650);
    expect(summary.limitShare).toBe(1);
  });
});

describe('getShiftedMonth', () => {
  it('moves across the year boundary', () => {
    expect(getShiftedMonth(DECEMBER, 1)).toEqual({ year: 2027, month: 0 });
  });
});
