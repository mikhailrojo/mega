import { METERS_PER_KM } from '../constants';
import { getDistanceMeters } from './geo';
import type { Trip } from './trip';

export type AddedTripMode = 'route' | 'km' | 'odometer';

export type OdometerConflict = {
  nextTrip: Trip;
  overlapKm: number;
};

export type OdometerShift = {
  trip: Trip;
  odometerStart: number;
  odometerEnd: number;
};

type Coordinate = {
  latitude: number;
  longitude: number;
};

const ROAD_FACTOR = 1.25;
const SAMPLE_SOURCE = 'sample';

const getRealTrips = (trips: Trip[]): Trip[] => trips.filter((trip) => trip.source !== SAMPLE_SOURCE);

export const getPreviousOdometerEnd = (trips: Trip[], startedAt: number): number | null =>
  getRealTrips(trips).reduce<Trip | null>((latest, trip) => (trip.startedAt < startedAt && (latest === null || trip.startedAt > latest.startedAt) ? trip : latest), null)
    ?.odometerEnd ?? null;

const getLaterTrips = (trips: Trip[], startedAt: number): Trip[] =>
  getRealTrips(trips)
    .filter((trip) => trip.startedAt > startedAt)
    .sort((left, right) => left.startedAt - right.startedAt);

export const getOdometerConflict = (trips: Trip[], startedAt: number, odometerEnd: number): OdometerConflict | null => {
  const nextTrip = getLaterTrips(trips, startedAt).at(0);
  if (nextTrip === undefined || nextTrip.odometerStart >= odometerEnd) {
    return null;
  }
  return { nextTrip, overlapKm: odometerEnd - nextTrip.odometerStart };
};

export const getOdometerShifts = (trips: Trip[], startedAt: number, shiftKm: number): OdometerShift[] =>
  getLaterTrips(trips, startedAt).map((trip) => ({ trip, odometerStart: trip.odometerStart + shiftKm, odometerEnd: trip.odometerEnd + shiftKm }));

export const getApproximateRoadKm = (from: Coordinate, to: Coordinate): number => (getDistanceMeters(from, to) * ROAD_FACTOR) / METERS_PER_KM;

export const getAddedTripKm = (mode: AddedTripMode, routeKm: number | null, enteredKm: number, odometerStart: number, odometerEnd: number): number => {
  if (mode === 'route') {
    return routeKm ?? 0;
  }
  if (mode === 'km') {
    return enteredKm;
  }
  return Math.max(0, odometerEnd - odometerStart);
};
