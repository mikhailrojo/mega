import { getRateAt, MONTHLY_LIMITS_EUR, type PayRule } from '../country/country';
import type { MonthSummary, Trip } from './trip';

export type MonthKey = {
  year: number;
  month: number;
};

export const getMonthKey = (timestamp: number): MonthKey => {
  const date = new Date(timestamp);
  return { year: date.getFullYear(), month: date.getMonth() };
};

export const getIsInMonth = (trip: Trip, monthKey: MonthKey): boolean => {
  const tripMonth = getMonthKey(trip.startedAt);
  return tripMonth.year === monthKey.year && tripMonth.month === monthKey.month;
};

export const getIsCounted = (trip: Trip): boolean => trip.kind !== 'personal';

export const getMonthTrips = (trips: Trip[], monthKey: MonthKey): Trip[] => trips.filter((trip) => getIsInMonth(trip, monthKey));

type CountedTotals = {
  workKm: number;
  uncappedEur: number;
  workTrips: number;
  allTrips: number;
};

export const getMonthSummary = (trips: Trip[], monthKey: MonthKey, payRule: PayRule): MonthSummary => {
  const monthlyLimitEur = MONTHLY_LIMITS_EUR[payRule.country];
  const totals = getMonthTrips(trips, monthKey).reduce<CountedTotals>(
    (current, trip) =>
      getIsCounted(trip)
        ? { workKm: current.workKm + trip.distanceKm, uncappedEur: current.uncappedEur + trip.distanceKm * getRateAt(payRule, trip.startedAt), workTrips: current.workTrips + 1, allTrips: current.allTrips + 1 }
        : { ...current, allTrips: current.allTrips + 1 },
    { workKm: 0, uncappedEur: 0, workTrips: 0, allTrips: 0 },
  );
  const { uncappedEur } = totals;
  const compensationEur = monthlyLimitEur === null ? uncappedEur : Math.min(uncappedEur, monthlyLimitEur);
  return {
    ...totals,
    compensationEur,
    leftEur: monthlyLimitEur === null ? null : monthlyLimitEur - compensationEur,
    limitShare: monthlyLimitEur === null ? null : compensationEur / monthlyLimitEur,
  };
};

export const getDefaultAddDay = (monthKey: MonthKey, now: number): number => {
  const currentMonth = getMonthKey(now);
  if (currentMonth.year === monthKey.year && currentMonth.month === monthKey.month) {
    return now;
  }
  return new Date(monthKey.year, monthKey.month, 1, 12).getTime();
};
