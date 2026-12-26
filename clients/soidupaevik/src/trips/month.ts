import { MONTHLY_LIMIT_EUR } from '../constants';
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

export const getMonthSummary = (trips: Trip[], monthKey: MonthKey, ratePerKm: number): MonthSummary => {
  const workTrips = trips.filter((trip) => trip.kind === 'work' && getIsInMonth(trip, monthKey));
  const workKm = workTrips.reduce((sum, trip) => sum + trip.distanceKm, 0);
  const uncappedEur = workKm * ratePerKm;
  const compensationEur = Math.min(uncappedEur, MONTHLY_LIMIT_EUR);
  return {
    workKm,
    workTrips: workTrips.length,
    compensationEur,
    uncappedEur,
    leftEur: MONTHLY_LIMIT_EUR - compensationEur,
    limitShare: compensationEur / MONTHLY_LIMIT_EUR,
  };
};
