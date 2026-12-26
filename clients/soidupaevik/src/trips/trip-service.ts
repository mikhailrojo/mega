import * as Location from 'expo-location';

import { getEuroText, getKmText } from '../format';
import { getActivityMinutesText, setTripActivityEnded, setTripActivityProps, setTripActivityStarted } from '../live-activity/live-activity';
import { removeScheduledNotification } from '../notifications/notifications';
import { getStoredValue, getTripByStartedAt, getTrips, setNewTrip, setStoredValue, setTripChanges } from '../storage/database';
import { getOdometer, getProfile, setOdometer, type Profile } from '../storage/profile';
import { getStrings } from '../i18n/language';
import { getIsRealTrip, getIsStale } from './auto-detection';
import type { AutoTripState, ManualTripState, TripKind } from './trip';

export const AUTO_TRIP_KEY = 'auto-trip';
export const MANUAL_TRIP_KEY = 'manual-trip';

export const getAutoTripState = (): Promise<AutoTripState | null> => getStoredValue<AutoTripState>(AUTO_TRIP_KEY);

export const getManualTripState = (): Promise<ManualTripState | null> => getStoredValue<ManualTripState>(MANUAL_TRIP_KEY);

export const setFinishedAutoTrip = async (state: AutoTripState): Promise<undefined> => {
  if (!getIsRealTrip(state)) {
    await removeScheduledNotification(state.notificationId);
    return undefined;
  }
  const odometer = await getOdometer();
  await setNewTrip({
    startedAt: state.startedAt,
    endedAt: state.lastMovingAt,
    distanceKm: state.distanceKm,
    kind: 'pending',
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

export const setTripKindByStartedAt = async (startedAt: number, kind: TripKind): Promise<undefined> => {
  await setStaleAutoTripClosed(Date.now());
  const trip = await getTripByStartedAt(startedAt);
  if (trip !== null && trip.kind === 'pending') {
    const strings = getStrings((await getProfile()).language);
    await setTripChanges(trip, { kind, purpose: kind === 'work' && trip.purpose === '' ? strings.defaultPurpose : trip.purpose });
  }
  return undefined;
};

const getActivityProps = (state: ManualTripState, profile: Profile, now: number) => {
  const strings = getStrings(profile.language);
  return {
    title: state.purpose === '' ? strings.liveTitle : `${strings.liveTitle} · ${state.purpose.toLowerCase()}`,
    kmLabel: strings.km,
    kmText: getKmText(state.distanceKm),
    euroText: getEuroText(Math.round(state.distanceKm * profile.ratePerKm * 100) / 100),
    minutesText: getActivityMinutesText(state.startedAt, now, strings.minutes),
  };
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
  };
  await setStoredValue(AUTO_TRIP_KEY, null);
  await setStoredValue(MANUAL_TRIP_KEY, state);
  await setOdometer(odometerStart);
  const profile = await getProfile();
  setTripActivityStarted(getActivityProps(state, profile, now));
  return undefined;
};

export const setManualActivityRefreshed = async (state: ManualTripState): Promise<undefined> => {
  const profile = await getProfile();
  await setTripActivityProps(getActivityProps(state, profile, Date.now()));
  return undefined;
};

export const setManualTripFinished = async (odometerEnd: number, purpose: string, comment: string): Promise<undefined> => {
  const state = await getManualTripState();
  await setTripActivityEnded();
  if (state === null) {
    return undefined;
  }
  const odometerKm = odometerEnd - state.odometerStart;
  await setNewTrip({
    startedAt: state.startedAt,
    endedAt: Date.now(),
    distanceKm: odometerKm > 0 ? odometerKm : state.distanceKm,
    kind: 'work',
    source: 'manual',
    purpose,
    comment,
    startLabel: '',
    endLabel: '',
    startLatitude: state.startLatitude,
    startLongitude: state.startLongitude,
    endLatitude: state.lastLatitude,
    endLongitude: state.lastLongitude,
    odometerStart: state.odometerStart,
    odometerEnd,
  });
  await setOdometer(odometerEnd);
  await setStoredValue(MANUAL_TRIP_KEY, null);
  return undefined;
};

export const setManualTripCancelled = async (): Promise<undefined> => {
  await setTripActivityEnded();
  await setStoredValue(MANUAL_TRIP_KEY, null);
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
