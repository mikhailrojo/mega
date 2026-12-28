import { describe, expect, it } from 'vitest';

import type { PayRule } from '../country/country';
import { getMonthReports, getPaidTrips, getPeriodOptions, getPeriodTotals, type ReportPeriod } from './report-period';
import type { Trip } from './trip';

const getTrip = (year: number, month: number, day: number, distanceKm: number, kind: Trip['kind'] = 'work'): Trip => {
  const startedAt = new Date(year, month, day, 9).getTime();
  return {
    id: startedAt,
    startedAt,
    endedAt: startedAt + 60000,
    distanceKm,
    kind,
    source: 'manual',
    purpose: '',
    comment: '',
    startLabel: 'A',
    endLabel: 'B',
    startLatitude: 0,
    startLongitude: 0,
    endLatitude: 0,
    endLongitude: 0,
    odometerStart: 0,
    odometerEnd: distanceKm,
  };
};

const TRIPS = [getTrip(2026, 9, 5, 700), getTrip(2026, 9, 6, 700), getTrip(2026, 10, 1, 100), getTrip(2026, 10, 2, 40, 'personal'), getTrip(2025, 11, 3, 10)];
const ESTONIA: PayRule = { country: 'ee', customRates: [] };
const FINLAND: PayRule = { country: 'fi', customRates: [] };
const YEAR: ReportPeriod = { kind: 'year', year: 2026 };

describe('getPeriodTotals', () => {
  it('applies the Estonian limit to every month, not to the year', () => {
    expect(getPeriodTotals(getMonthReports(TRIPS, YEAR, ESTONIA))).toEqual({ workKm: 1500, compensationEur: 600 });
  });

  it('has no limit for Finland', () => {
    expect(getPeriodTotals(getMonthReports(TRIPS, YEAR, FINLAND))).toEqual({ workKm: 1500, compensationEur: 825 });
  });
});

describe('getPeriodOptions', () => {
  it('lists months with trips, the current month and a whole year for years with trips', () => {
    expect(getPeriodOptions(TRIPS, new Date(2027, 0, 2).getTime())).toEqual([
      { kind: 'month', year: 2027, month: 0 },
      { kind: 'month', year: 2026, month: 10 },
      { kind: 'month', year: 2026, month: 9 },
      { kind: 'year', year: 2026 },
      { kind: 'month', year: 2025, month: 11 },
      { kind: 'year', year: 2025 },
    ]);
  });
});

describe('getPaidTrips', () => {
  it('sums to the capped month total and skips uncounted trips', () => {
    const [november, october] = getMonthReports(TRIPS, YEAR, ESTONIA);
    expect(november && getPaidTrips(november, ESTONIA).map((paid) => paid.amountEur)).toEqual([50]);
    expect(october && getPaidTrips(october, ESTONIA).map((paid) => paid.amountEur)).toEqual([350, 200]);
  });
});

describe('Finnish rate change at New Year', () => {
  const NEW_YEAR_TRIPS = [getTrip(2026, 11, 31, 100), getTrip(2027, 0, 1, 100)];

  it('pays each trip at the rate of its own date in months and years', () => {
    const getEuro = (period: ReportPeriod) => getPeriodTotals(getMonthReports(NEW_YEAR_TRIPS, period, FINLAND)).compensationEur;
    expect(getEuro({ kind: 'month', year: 2026, month: 11 })).toBe(55);
    expect(getEuro({ kind: 'month', year: 2027, month: 0 })).toBe(58);
    expect(getEuro({ kind: 'year', year: 2026 })).toBe(55);
    expect(getEuro({ kind: 'year', year: 2027 })).toBe(58);
  });
});

describe('a rate changed in the middle of a month', () => {
  const FROM = new Date(2026, 11, 15).getTime();
  const rule: PayRule = { country: 'ee', customRates: [{ from: FROM, ratePerKm: 0.3 }] };
  const trips = [getTrip(2026, 11, 10, 100), getTrip(2026, 11, 20, 100)];

  it('pays earlier trips at the old rate and later ones at the new rate', () => {
    const [december] = getMonthReports(trips, { kind: 'month', year: 2026, month: 11 }, rule);
    expect(december?.summary.compensationEur).toBe(80);
    expect(december && getPaidTrips(december, rule).map(({ ratePerKm, amountEur }) => [ratePerKm, amountEur])).toEqual([[0.5, 50], [0.3, 30]]);
  });
});
