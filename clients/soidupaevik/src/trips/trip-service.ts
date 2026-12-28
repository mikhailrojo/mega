import * as Location from 'expo-location';

import { getEuroText, getGroupedNumber, getKmText } from '../format';
import { getActivityMinutesText, setTripActivityEnded, setTripActivityShown } from '../live-activity/live-activity';
import { setEventLogged } from '../diagnostics/event-log';
import { getStoredValue, getTrips, removeTripPoints, setNewTrip, setStoredValue, setTripChanges, setTripPointAdded, setTripRouteThinned } from '../storage/database';
import { getOdometer, getProfile, setOdometer, type Profile } from '../storage/profile';
import { getStrings } from '../i18n/language';
import { ANALYTICS_EVENTS, track } from '../analytics/track';
import { MIN_AUTO_TRIP_KM } from '../constants';
import { getAutoTripVerdict, getIsStale } from './auto-detection';
import { getMotionActivities } from '../../modules/motion-activity';
import { getTripMotion, type TripMotion } from '../motion/trip-motion';
import { getOdometerShifts } from './added-trip';
import type { AddedTripRoute } from './added-trip-route';
import { ADDED_SOURCE, type AutoTripState, type ManualTripFinish, type ManualTripState } from './trip';

export const AUTO_TRIP_KEY = 'auto-trip';
export const MANUAL_TRIP_KEY = 'manual-trip';

export const getAutoTripState = (): Promise<AutoTripState | null> => getStoredValue<AutoTripState>(AUTO_TRIP_KEY);

export const getManualTripState = (): Promise<ManualTripState | null> => getStoredValue<ManualTripState>(MANUAL_TRIP_KEY);

const getAutoTripMotion = async (state: AutoTripState): Promise<TripMotion> =>
  getTripMotion(await getMotionActivities(state.startedAt, state.lastMovingAt), state.startedAt, state.lastMovingAt);

export const setFinishedAutoTrip = async (state: AutoTripState): Promise<undefined> => {
  await setTripActivityEnded();
  const verdict = getAutoTripVerdict(state);
  if (verdict !== 'real') {
    await setEventLogged(`auto trip finished: ${getKmText(state.distanceKm)} km, dropped (${verdict})`);
    await removeTripPoints(state.startedAt);
    return undefined;
  }
  const motion = await getAutoTripMotion(state);
  if (motion === 'bicycle' || motion === 'foot') {
    await setEventLogged(`auto trip finished: ${getKmText(state.distanceKm)} km, dropped (not a car: ${motion})`);
    await removeTripPoints(state.startedAt);
    return undefined;
  }
  const isCounted = motion === 'car';
  await setEventLogged(`auto trip finished: ${getKmText(state.distanceKm)} km, saved${isCounted ? '' : ' as not counted (motion unknown)'}`);
  await setTripRouteThinned(state.startedAt);
  const odometer = await getOdometer();
  await setNewTrip({
    startedAt: state.startedAt,
    endedAt: state.lastMovingAt,
    distanceKm: state.distanceKm,
    kind: isCounted ? 'work' : 'personal',
    source: 'auto',
    purpose: '',
    comment: '',
    startLabel: '',
    endLabel: '',
    startLatitude: state.startLatitude,
    startLongitude: state.startLongitude,
    endLatitude: state.lastLatitude,
    endLongitude: state.lastLongitude,
    odometerStart: Math.round(odometer),
    odometerEnd: Math.round(odometer + state.distanceKm),
  });
  await setOdometer(odometer + state.distanceKm);
  track(ANALYTICS_EVENTS.tripSaved, { source: 'auto', km: Math.round(state.distanceKm), counted: isCounted });
  return undefined;
};

export const setStaleAutoTripClosed = async (now: number): Promise<undefined> => {
  const state = await getAutoTripState();
  if (state === null || !getIsStale(state, now)) {
    return undefined;
  }
  await setStoredValue(AUTO_TRIP_KEY, null);
  await setFinishedAutoTrip(state);
  return undefined;
};

export const setCarTripStarted = async (): Promise<undefined> => {
  if ((await getManualTripState()) !== null) {
    return undefined;
  }
  const autoState = await getAutoTripState();
  const position = await Location.getLastKnownPositionAsync();
  const now = Date.now();
  const latitude = position?.coords.latitude ?? 0;
  const longitude = position?.coords.longitude ?? 0;
  const state: ManualTripState = {
    startedAt: autoState === null ? now : autoState.startedAt,
    odometerStart: Math.round(await getOdometer()),
    distanceKm: autoState === null ? 0 : autoState.distanceKm,
    purpose: '',
    startLatitude: autoState === null ? latitude : autoState.startLatitude,
    startLongitude: autoState === null ? longitude : autoState.startLongitude,
    lastLatitude: autoState === null ? latitude : autoState.lastLatitude,
    lastLongitude: autoState === null ? longitude : autoState.lastLongitude,
    lastPointAt: autoState === null ? now : autoState.lastPointAt,
    isCarTrip: true,
  };
  await setStoredValue(AUTO_TRIP_KEY, null);
  await setStoredValue(MANUAL_TRIP_KEY, state);
  track(ANALYTICS_EVENTS.tripStarted, { source: 'carplay' });
  await setEventLogged(`car trip started${autoState === null ? '' : ' (merged auto trip)'}${position === null ? ' (no position yet)' : ''}`);
  const profile = await getProfile();
  await setTripActivityShown(getActivityProps(state, profile, now), state.startedAt);
  return undefined;
};

export const setCarTripFinished = async (): Promise<undefined> => {
  const state = await getManualTripState();
  if (state === null || state.isCarTrip !== true) {
    return undefined;
  }
  if (state.distanceKm < MIN_AUTO_TRIP_KM) {
    await setTripActivityEnded();
    await setStoredValue(MANUAL_TRIP_KEY, null);
    await removeTripPoints(state.startedAt);
    await setEventLogged(`car trip dropped (tooShort): ${getKmText(state.distanceKm)} km`);
    return undefined;
  }
  await setManualTripFinished({
    odometerStart: state.odometerStart,
    odometerEnd: state.odometerStart + state.distanceKm,
    purpose: '',
    isCounted: true,
    endedAt: Date.now(),
  });
  return undefined;
};

export const setAutoTripFinishedNow = async (): Promise<undefined> => {
  const state = await getAutoTripState();
  if (state === null) {
    return undefined;
  }
  await setStoredValue(AUTO_TRIP_KEY, null);
  await setFinishedAutoTrip(state);
  return undefined;
};

type ActivityTrip = {
  startedAt: number;
  distanceKm: number;
  odometerStart: number;
  purpose: string;
};

const CENTS = 100;

const getActivityProps = (trip: ActivityTrip, profile: Profile, now: number) => {
  const strings = getStrings(profile.language);
  return {
    title: trip.purpose === '' ? strings.liveTitle : `${strings.liveTitle} · ${trip.purpose.toLowerCase()}`,
    subtitle: strings.getStartOdometer(getGroupedNumber(trip.odometerStart)),
    kmLabel: strings.km,
    kmText: getKmText(trip.distanceKm),
    euroText: `+${getEuroText(Math.round(trip.distanceKm * profile.ratePerKm * CENTS) / CENTS)} €`,
    minutesText: getActivityMinutesText(trip.startedAt, now, strings.minutes),
  };
};

export const setAutoActivityRefreshed = async (state: AutoTripState): Promise<undefined> => {
  const profile = await getProfile();
  const odometer = await getOdometer();
  await setTripActivityShown(getActivityProps({ startedAt: state.startedAt, distanceKm: state.distanceKm, odometerStart: odometer, purpose: '' }, profile, Date.now()), state.startedAt);
  return undefined;
};

export const setManualTripStarted = async (odometerStart: number, purpose: string): Promise<undefined> => {
  const position = await Location.getLastKnownPositionAsync();
  const latitude = position?.coords.latitude ?? 0;
  const longitude = position?.coords.longitude ?? 0;
  const now = Date.now();
  const state: ManualTripState = {
    startedAt: now,
    odometerStart,
    distanceKm: 0,
    purpose,
    startLatitude: latitude,
    startLongitude: longitude,
    lastLatitude: latitude,
    lastLongitude: longitude,
    lastPointAt: now,
    isCarTrip: false,
  };
  await setStoredValue(AUTO_TRIP_KEY, null);
  await setStoredValue(MANUAL_TRIP_KEY, state);
  await setOdometer(odometerStart);
  const profile = await getProfile();
  await setTripActivityShown(getActivityProps(state, profile, now), state.startedAt);
  await setEventLogged('manual trip started');
  return undefined;
};

export const setManualActivityRefreshed = async (state: ManualTripState): Promise<undefined> => {
  const profile = await getProfile();
  await setTripActivityShown(getActivityProps(state, profile, Date.now()), state.startedAt);
  return undefined;
};

export const setManualTripFinished = async (finish: ManualTripFinish): Promise<undefined> => {
  const state = await getManualTripState();
  await setTripActivityEnded();
  if (state === null) {
    return undefined;
  }
  const { odometerStart, odometerEnd } = finish;
  const odometerKm = odometerEnd - odometerStart;
  await setNewTrip({
    startedAt: state.startedAt,
    endedAt: finish.endedAt,
    distanceKm: odometerKm > 0 ? odometerKm : state.distanceKm,
    kind: finish.isCounted ? 'work' : 'personal',
    source: 'manual',
    purpose: finish.purpose,
    comment: '',
    startLabel: '',
    endLabel: '',
    startLatitude: state.startLatitude,
    startLongitude: state.startLongitude,
    endLatitude: state.lastLatitude,
    endLongitude: state.lastLongitude,
    odometerStart,
    odometerEnd,
  });
  await setOdometer(odometerEnd);
  await setStoredValue(MANUAL_TRIP_KEY, null);
  await setTripRouteThinned(state.startedAt);
  await setEventLogged(`manual trip saved: ${getKmText(odometerKm > 0 ? odometerKm : state.distanceKm)} km`);
  return undefined;
};

const getPlaceLabel = async (latitude: number, longitude: number, unknownPlace: string): Promise<string> => {
  if (latitude === 0 && longitude === 0) {
    return unknownPlace;
  }
  try {
    const addresses = await Location.reverseGeocodeAsync({ latitude, longitude });
    const address = addresses.at(0);
    return address?.district ?? address?.street ?? address?.city ?? unknownPlace;
  } catch {
    return '';
  }
};

export const setMissingPlaceLabels = async (): Promise<undefined> => {
  const trips = await getTrips();
  const { unknownPlace } = getStrings((await getProfile()).language);
  const unlabeledTrips = trips.filter((trip) => trip.startLabel === '' || trip.endLabel === '').slice(0, 10);
  await unlabeledTrips.reduce<Promise<undefined>>(async (previous, trip) => {
    await previous;
    const startLabel = trip.startLabel === '' ? await getPlaceLabel(trip.startLatitude, trip.startLongitude, unknownPlace) : trip.startLabel;
    const endLabel = trip.endLabel === '' ? await getPlaceLabel(trip.endLatitude, trip.endLongitude, unknownPlace) : trip.endLabel;
    await setTripChanges(trip, { startLabel, endLabel });
    return undefined;
  }, Promise.resolve(undefined));
  return undefined;
};

export type AddedTripInput = {
  startedAt: number;
  durationMs: number;
  km: number;
  isCounted: boolean;
  purpose: string;
  startLabel: string;
  endLabel: string;
  odometerStart: number;
  route: AddedTripRoute | null;
  isOdometerShifted: boolean;
};

const ROUTE_POINT_STEP_MS = 1000;

export const setAddedTrip = async (input: AddedTripInput): Promise<undefined> => {
  const trips = await getTrips();
  const odometerEnd = input.odometerStart + input.km;
  const shifts = input.isOdometerShifted ? getOdometerShifts(trips, input.startedAt, input.km) : [];
  await setNewTrip({
    startedAt: input.startedAt,
    endedAt: input.startedAt + input.durationMs,
    distanceKm: input.km,
    kind: input.isCounted ? 'work' : 'personal',
    source: ADDED_SOURCE,
    purpose: input.isCounted ? input.purpose : '',
    comment: '',
    startLabel: input.startLabel,
    endLabel: input.endLabel,
    startLatitude: input.route?.from.latitude ?? 0,
    startLongitude: input.route?.from.longitude ?? 0,
    endLatitude: input.route?.to.latitude ?? 0,
    endLongitude: input.route?.to.longitude ?? 0,
    odometerStart: input.odometerStart,
    odometerEnd,
  });
  await (input.route?.points ?? []).reduce<Promise<undefined>>(async (previous, point, index) => {
    await previous;
    return setTripPointAdded(input.startedAt, { ...point, recordedAt: input.startedAt + index * ROUTE_POINT_STEP_MS });
  }, Promise.resolve(undefined));
  if ((input.route?.points.length ?? 0) > 0) {
    await setTripRouteThinned(input.startedAt);
  }
  await shifts.reduce<Promise<undefined>>(async (previous, shift) => {
    await previous;
    return setTripChanges(shift.trip, { odometerStart: shift.odometerStart, odometerEnd: shift.odometerEnd });
  }, Promise.resolve(undefined));
  const isLatestTrip = !trips.some((trip) => trip.startedAt > input.startedAt);
  if (isLatestTrip) {
    await setOdometer(odometerEnd);
  }
  if (shifts.length > 0) {
    await setOdometer((await getOdometer()) + input.km);
  }
  await setEventLogged(`trip added by hand: ${getKmText(input.km)} km${shifts.length > 0 ? `, ${shifts.length} later trips shifted` : ''}`);
  return undefined;
};
