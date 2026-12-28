import { getRateAt, MONTHLY_LIMITS_EUR, type PayRule } from '../country/country';
import { getIsCounted, getMonthKey, getMonthSummary, getMonthTrips, type MonthKey } from './month';
import type { MonthSummary, Trip } from './trip';

export type MonthPeriod = MonthKey & { kind: 'month' };

export type YearPeriod = { kind: 'year'; year: number };

export type ReportPeriod = MonthPeriod | YearPeriod;

export type MonthReport = {
  period: MonthPeriod;
  trips: Trip[];
  summary: MonthSummary;
};

export type PeriodTotals = {
  workKm: number;
  compensationEur: number;
};

const CENTS = 100;

export const getRoundedCents = (euro: number): number => Math.round(euro * CENTS) / CENTS;

export const getMonthPeriod = (timestamp: number): MonthPeriod => ({ kind: 'month', ...getMonthKey(timestamp) });

export const getPeriodId = (period: ReportPeriod): string => (period.kind === 'year' ? String(period.year) : `${period.year}-${String(period.month + 1).padStart(2, '0')}`);

const getUniqueMonths = (periods: MonthPeriod[]): MonthPeriod[] => [...new Map(periods.map((period) => [getPeriodId(period), period])).values()];

const getNewestFirst = (periods: MonthPeriod[]): MonthPeriod[] => [...periods].sort((left, right) => getPeriodId(right).localeCompare(getPeriodId(left)));

export const getPeriodOptions = (trips: Trip[], now: number): ReportPeriod[] => {
  const months = getNewestFirst(getUniqueMonths([getMonthPeriod(now), ...trips.map((trip) => getMonthPeriod(trip.startedAt))]));
  const tripYears = new Set(trips.map((trip) => getMonthKey(trip.startedAt).year));
  const years = [...new Set(months.map((month) => month.year))];
  return years.flatMap((year): ReportPeriod[] => {
    const yearMonths = months.filter((month) => month.year === year);
    return tripYears.has(year) ? [...yearMonths, { kind: 'year', year }] : yearMonths;
  });
};

export const getPeriodTrips = (trips: Trip[], period: ReportPeriod): Trip[] =>
  period.kind === 'month' ? getMonthTrips(trips, period) : trips.filter((trip) => getMonthKey(trip.startedAt).year === period.year);

export const getMonthReports = (trips: Trip[], period: ReportPeriod, payRule: PayRule): MonthReport[] =>
  getNewestFirst(getUniqueMonths(getPeriodTrips(trips, period).map((trip) => getMonthPeriod(trip.startedAt)))).map((month) => ({
    period: month,
    trips: getMonthTrips(trips, month),
    summary: getMonthSummary(trips, month, payRule),
  }));

export const getPeriodTotals = (reports: MonthReport[]): PeriodTotals =>
  reports.reduce<PeriodTotals>(
    (totals, { summary }) => ({
      workKm: totals.workKm + summary.workKm,
      compensationEur: getRoundedCents(totals.compensationEur + getRoundedCents(summary.compensationEur)),
    }),
    { workKm: 0, compensationEur: 0 },
  );

export type PaidTrip = {
  trip: Trip;
  ratePerKm: number;
  amountEur: number;
};

export const getPaidTrips = ({ trips }: MonthReport, payRule: PayRule): PaidTrip[] => {
  const monthlyLimitEur = MONTHLY_LIMITS_EUR[payRule.country] ?? Infinity;
  return trips
    .filter(getIsCounted)
    .sort((left, right) => left.startedAt - right.startedAt)
    .reduce<{ paidTrips: PaidTrip[]; earnedEur: number; paidEur: number }>(
      (current, trip) => {
        const ratePerKm = getRateAt(payRule, trip.startedAt);
        const earnedEur = current.earnedEur + trip.distanceKm * ratePerKm;
        const paidEur = getRoundedCents(Math.min(earnedEur, monthlyLimitEur));
        return { paidTrips: [...current.paidTrips, { trip, ratePerKm, amountEur: getRoundedCents(paidEur - current.paidEur) }], earnedEur, paidEur };
      },
      { paidTrips: [], earnedEur: 0, paidEur: 0 },
    ).paidTrips;
};

export type RatePeriod = {
  from: number;
  ratePerKm: number;
};

export const getRatePeriods = (trips: Trip[], payRule: PayRule): RatePeriod[] =>
  trips
    .filter(getIsCounted)
    .sort((left, right) => left.startedAt - right.startedAt)
    .reduce<RatePeriod[]>((ratePeriods, trip) => {
      const ratePerKm = getRateAt(payRule, trip.startedAt);
      return ratePeriods.at(-1)?.ratePerKm === ratePerKm ? ratePeriods : [...ratePeriods, { from: trip.startedAt, ratePerKm }];
    }, []);
