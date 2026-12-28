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

export const getShiftedMonth = (monthKey: MonthKey, shift: number): MonthKey => {
  const date = new Date(monthKey.year, monthKey.month + shift, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
};

export const getIsCounted = (trip: Trip): boolean => trip.kind !== 'personal';

export const getMonthTrips = (trips: Trip[], monthKey: MonthKey): Trip[] => trips.filter((trip) => getIsInMonth(trip, monthKey));

type CountedTotals = {
  workKm: number;
  workTrips: number;
  allTrips: number;
};

export const getMonthSummary = (trips: Trip[], monthKey: MonthKey, ratePerKm: number, monthlyLimitEur: number | null): MonthSummary => {
  const totals = getMonthTrips(trips, monthKey).reduce<CountedTotals>(
    (current, trip) =>
      getIsCounted(trip)
        ? { workKm: current.workKm + trip.distanceKm, workTrips: current.workTrips + 1, allTrips: current.allTrips + 1 }
        : { ...current, allTrips: current.allTrips + 1 },
    { workKm: 0, workTrips: 0, allTrips: 0 },
  );
  const uncappedEur = totals.workKm * ratePerKm;
  const compensationEur = monthlyLimitEur === null ? uncappedEur : Math.min(uncappedEur, monthlyLimitEur);
  return {
    ...totals,
    compensationEur,
    uncappedEur,
    leftEur: monthlyLimitEur === null ? null : monthlyLimitEur - compensationEur,
    limitShare: monthlyLimitEur === null ? null : compensationEur / monthlyLimitEur,
  };
};

export type DayGroup = {
  dayStart: number;
  trips: Trip[];
};

const getDayStart = (timestamp: number): number => {
  const date = new Date(timestamp);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
};

export const getDayGroups = (trips: Trip[]): DayGroup[] =>
  [...trips]
    .sort((left, right) => right.startedAt - left.startedAt)
    .reduce<DayGroup[]>((groups, trip) => {
      const dayStart = getDayStart(trip.startedAt);
      const lastGroup = groups.at(-1);
      if (lastGroup !== undefined && lastGroup.dayStart === dayStart) {
        return [...groups.slice(0, -1), { dayStart, trips: [...lastGroup.trips, trip] }];
      }
      return [...groups, { dayStart, trips: [trip] }];
    }, []);

export const getDefaultAddDay = (monthKey: MonthKey, now: number): number => {
  const currentMonth = getMonthKey(now);
  if (currentMonth.year === monthKey.year && currentMonth.month === monthKey.month) {
    return now;
  }
  return new Date(monthKey.year, monthKey.month, 1, 12).getTime();
};
