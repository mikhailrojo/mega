import * as Location from 'expo-location';

import { getEuroText, getGroupedNumber, getKmText, getTimeText } from '../format';
import { getActivityMinutesText, setStoppedActivityShown, setTripActivityEnded, setTripActivityShown } from '../live-activity/live-activity';
import { setHomeWidgetMonthShown, setHomeWidgetTripShown } from '../home-widget/home-widget';
import { setEventLogged } from '../diagnostics/event-log';
import { getStoredValue, getTrips, removeTripPoints, removeTripPointsAfter, setNewTrip, setStoredValue, setTripChanges, setTripPointAdded, setTripRouteThinned } from '../storage/database';
import { getOdometer, getProfile, setOdometer, type Profile } from '../storage/profile';
import { getRateAt } from '../country/country';
import { getStrings } from '../i18n/language';
import { ANALYTICS_EVENTS, track } from '../analytics/track';
import { MIN_AUTO_TRIP_KM } from '../constants';
import { getAutoTripVerdict, getIsStale } from './auto-detection';
import { getBackdatedState } from './standstill';
import { getPlaceLabels, type PlaceAddress } from './place-label';
import { getOdometerShifts } from './added-trip';
import type { AddedTripRoute } from './added-trip-route';
import { ADDED_SOURCE, type AutoTripState, type ManualTripFinish, type ManualTripState } from './trip';

export const AUTO_TRIP_KEY = 'auto-trip';
export const MANUAL_TRIP_KEY = 'manual-trip';
const ROUTE_POINT_STEP_MS = 1000;

const setHomeWidgetMonthRefreshed = async (): Promise<undefined> => setHomeWidgetMonthShown(await getTrips(), await getProfile(), Date.now());

export const getAutoTripState = (): Promise<AutoTripState | null> => getStoredValue<AutoTripState>(AUTO_TRIP_KEY);

export const getManualTripState = (): Promise<ManualTripState | null> => getStoredValue<ManualTripState>(MANUAL_TRIP_KEY);

export const setFinishedAutoTrip = async (state: AutoTripState): Promise<undefined> => {
  await setTripActivityEnded();
  const verdict = getAutoTripVerdict(state);
  if (verdict === 'tooShort' || verdict === 'tooSlow') {
    await setEventLogged(`auto trip finished: ${getKmText(state.distanceKm)} km, dropped (${verdict})`);
    await removeTripPoints(state.startedAt);
    await setHomeWidgetMonthRefreshed();
    return undefined;
  }
  const isCounted = verdict === 'counted';
  await setEventLogged(`auto trip finished: ${getKmText(state.distanceKm)} km, max ${Math.round(state.maxSpeedKmh)} km/h, saved${isCounted ? '' : ' as not counted (borderline speed)'}`);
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
  await setHomeWidgetMonthRefreshed();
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

export type CarTripSource = 'carplay' | 'shortcut' | 'widget';

export const setCarTripStarted = async (source: CarTripSource = 'carplay'): Promise<undefined> => {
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
  track(ANALYTICS_EVENTS.tripStarted, { source });
  await setEventLogged(`${source} trip started${autoState === null ? '' : ' (merged auto trip)'}${position === null ? ' (no position yet)' : ''}`);
  const profile = await getProfile();
  await setActivityFor(state, profile, now);
  return undefined;
};

export type TripFinishReason = 'standstill' | 'carplay' | 'shortcut';

const setTripEndPending = async (state: ManualTripState, endedAt: number): Promise<ManualTripState> => {
  const pendingState = { ...state, endedAt };
  await setTripActivityEnded();
  await setStoredValue(MANUAL_TRIP_KEY, pendingState);
  await setHomeWidgetMonthRefreshed();
  return pendingState;
};

export const getManualTripEndPending = async (): Promise<ManualTripState | null> => {
  const state = await getManualTripState();
  return state === null || state.endedAt !== undefined ? state : setTripEndPending(state, Date.now());
};

const setShortTripDropped = async (state: ManualTripState): Promise<undefined> => {
  await setTripActivityEnded();
  await setStoredValue(MANUAL_TRIP_KEY, null);
  await removeTripPoints(state.startedAt);
  await setEventLogged(`car trip dropped (tooShort): ${getKmText(state.distanceKm)} km`);
  return setHomeWidgetMonthRefreshed();
};

export const setManualTripAutoFinished = async (runningState: ManualTripState, reason: TripFinishReason): Promise<undefined> => {
  const state = getBackdatedState(runningState);
  if (state.isCarTrip && state.distanceKm < MIN_AUTO_TRIP_KM) {
    return setShortTripDropped(state);
  }
  const endedAt = state.lastMove?.at ?? Date.now();
  await setStoredValue(MANUAL_TRIP_KEY, state);
  await removeTripPointsAfter(state.startedAt, endedAt);
  await setEventLogged(`trip finished automatically (${reason}), ended at ${getTimeText(endedAt)}`);
  await setManualTripFinished({
    odometerStart: state.odometerStart,
    odometerEnd: state.odometerStart + state.distanceKm,
    purpose: state.purpose,
    isCounted: true,
    endedAt,
    places: null,
  });
  track(ANALYTICS_EVENTS.tripSaved, { source: reason, km: Math.round(state.distanceKm), counted: true });
  return undefined;
};

export const setCarTripFinished = async (reason: 'carplay' | 'shortcut'): Promise<undefined> => {
  const state = await getManualTripState();
  if (state === null || state.endedAt !== undefined) {
    return undefined;
  }
  const isLocationGranted = (await Location.getForegroundPermissionsAsync()).status === Location.PermissionStatus.GRANTED;
  const isButtonTripKept = !state.isCarTrip && reason === 'carplay' && (!isLocationGranted || getBackdatedState(state).distanceKm < MIN_AUTO_TRIP_KM);
  if (isButtonTripKept) {
    return undefined;
  }
  if (!isLocationGranted) {
    await setTripEndPending(state, Date.now());
    return setEventLogged('car trip ended without location: waiting for odometer');
  }
  return setManualTripAutoFinished(state, reason);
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
  const strings = getStrings(profile);
  return {
    title: trip.purpose === '' ? strings.liveTitle : `${strings.liveTitle} · ${trip.purpose.toLowerCase()}`,
    subtitle: strings.getStartOdometer(getGroupedNumber(trip.odometerStart)),
    kmLabel: strings.km,
    kmText: getKmText(trip.distanceKm),
    euroText: `+${getEuroText(Math.round(trip.distanceKm * getRateAt(profile, trip.startedAt) * CENTS) / CENTS)} €`,
    minutesText: getActivityMinutesText(trip.startedAt, now, strings.minutes),
  };
};

const setActivityFor = async (trip: ActivityTrip, profile: Profile, now: number): Promise<undefined> => {
  const strings = getStrings(profile);
  const props = getActivityProps(trip, profile, now);
  setHomeWidgetTripShown(trip.distanceKm, props.euroText, profile);
  setStoppedActivityShown({ ...props, title: strings.liveStoppedTitle, subtitle: strings.liveStoppedSubtitle });
  return setTripActivityShown(props, trip.startedAt);
};

export const setAutoActivityRefreshed = async (state: AutoTripState): Promise<undefined> => {
  const profile = await getProfile();
  const odometer = await getOdometer();
  await setActivityFor({ startedAt: state.startedAt, distanceKm: state.distanceKm, odometerStart: odometer, purpose: '' }, profile, Date.now());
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
  await setActivityFor(state, profile, now);
  await setEventLogged('manual trip started');
  return undefined;
};

export const setManualActivityRefreshed = async (state: ManualTripState): Promise<undefined> => {
  const profile = await getProfile();
  await setActivityFor(state, profile, Date.now());
  return undefined;
};

export const setManualTripFinished = async (finish: ManualTripFinish): Promise<undefined> => {
  const state = await getManualTripState();
  await setTripActivityEnded();
  if (state === null) {
    return undefined;
  }
  const { odometerStart, odometerEnd, places } = finish;
  const odometerKm = odometerEnd - odometerStart;
  await setNewTrip({
    startedAt: state.startedAt,
    endedAt: finish.endedAt,
    distanceKm: odometerKm > 0 ? odometerKm : state.distanceKm,
    kind: finish.isCounted ? 'work' : 'personal',
    source: 'manual',
    purpose: finish.purpose,
    comment: '',
    startLabel: places?.startLabel ?? '',
    endLabel: places?.endLabel ?? '',
    startLatitude: places?.startLatitude ?? state.startLatitude,
    startLongitude: places?.startLongitude ?? state.startLongitude,
    endLatitude: places?.endLatitude ?? state.lastLatitude,
    endLongitude: places?.endLongitude ?? state.lastLongitude,
    odometerStart,
    odometerEnd,
  });
  await (places?.points ?? []).reduce<Promise<undefined>>(async (previous, point, index) => {
    await previous;
    return setTripPointAdded(state.startedAt, { ...point, recordedAt: state.startedAt + index * ROUTE_POINT_STEP_MS });
  }, Promise.resolve(undefined));
  await setOdometer(odometerEnd);
  await setStoredValue(MANUAL_TRIP_KEY, null);
  await setTripRouteThinned(state.startedAt);
  await setEventLogged(`manual trip saved: ${getKmText(odometerKm > 0 ? odometerKm : state.distanceKm)} km`);
  await setHomeWidgetMonthRefreshed();
  return undefined;
};

const UNKNOWN_ADDRESS: PlaceAddress = { district: null, street: null, city: null };

const getPlaceAddress = async (latitude: number, longitude: number): Promise<PlaceAddress | null> => {
  if (latitude === 0 && longitude === 0) {
    return UNKNOWN_ADDRESS;
  }
  try {
    const addresses = await Location.reverseGeocodeAsync({ latitude, longitude });
    return addresses.at(0) ?? UNKNOWN_ADDRESS;
  } catch {
    return null;
  }
};

export const setMissingPlaceLabels = async (): Promise<undefined> => {
  const trips = await getTrips();
  const { unknownPlace } = getStrings(await getProfile());
  const unlabeledTrips = trips.filter((trip) => trip.startLabel === '' || trip.endLabel === '').slice(0, 10);
  await unlabeledTrips.reduce<Promise<undefined>>(async (previous, trip) => {
    await previous;
    const startAddress = await getPlaceAddress(trip.startLatitude, trip.startLongitude);
    const endAddress = await getPlaceAddress(trip.endLatitude, trip.endLongitude);
    const { startLabel, endLabel } = getPlaceLabels(startAddress, endAddress, unknownPlace);
    await setTripChanges(trip, { startLabel: trip.startLabel || startLabel, endLabel: trip.endLabel || endLabel });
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
  await setHomeWidgetMonthRefreshed();
  return undefined;
};
