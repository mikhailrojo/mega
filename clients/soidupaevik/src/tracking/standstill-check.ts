import * as Location from 'expo-location';

import { getIsCarConnected } from '../../modules/car-connection';
import { MANUAL_TRIP_KEY, getAutoTripState, getManualTripState, setManualTripAutoFinished, setStaleAutoTripClosed } from '../trips/trip-service';
import { setStoredValue } from '../storage/database';
import { setEventLogged } from '../diagnostics/event-log';
import { getHasDrivenAway, getManualStep, getStandstillVerdict } from '../trips/standstill';
import type { GeoPoint, ManualTripState } from '../trips/trip';
import { getAccessLevel, setIdleModeResumed, setTrackingForLevel } from './tracking';
import { getQueued } from './trip-queue';

const CHECK_INTERVAL_MS = 60000;
const MAX_CHECK_GAP_MS = 3 * CHECK_INTERVAL_MS;
const POSITION_MAX_AGE_MS = 60000;
const POSITION_TIMEOUT_MS = 3000;

let watchedSince = Date.now();
let lastCheckAt = watchedSince;

const setWatchRefreshed = (now: number): undefined => {
  if (now - lastCheckAt > MAX_CHECK_GAP_MS) {
    watchedSince = now;
  }
  lastCheckAt = now;
  return undefined;
};

const getCurrentPoint = async (): Promise<GeoPoint | null> => {
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), POSITION_TIMEOUT_MS));
  const position =
    (await Location.getLastKnownPositionAsync({ maxAge: POSITION_MAX_AGE_MS })) ??
    (await Promise.race([Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }).catch(() => null), timeout]));
  return position === null ? null : { latitude: position.coords.latitude, longitude: position.coords.longitude, recordedAt: Math.round(position.timestamp), speedKmh: 0 };
};

const setStandingTripFinished = async (state: ManualTripState): Promise<undefined> => {
  await setManualTripAutoFinished(state, 'standstill');
  return setTrackingForLevel(await getAccessLevel(), false);
};

const setPositionChecked = async (state: ManualTripState): Promise<undefined> => {
  const point = await getCurrentPoint();
  if (point === null) {
    return undefined;
  }
  if (!getHasDrivenAway(state, point)) {
    return setStandingTripFinished(state);
  }
  await setStoredValue(MANUAL_TRIP_KEY, getManualStep(state, point));
  return setEventLogged('trip continues: moved while the app was closed');
};

export const setManualStandstillChecked = async (now: number): Promise<undefined> => {
  setWatchRefreshed(now);
  const state = await getManualTripState();
  if (state === null) {
    return undefined;
  }
  const verdict = getStandstillVerdict(state, now, watchedSince);
  if (verdict === 'running' || getIsCarConnected() || (await getAccessLevel()) === 'none') {
    return undefined;
  }
  return verdict === 'finish' ? setStandingTripFinished(state) : setPositionChecked(state);
};

const setAutoStandstillChecked = async (now: number): Promise<undefined> => {
  if ((await getAutoTripState()) === null) {
    return undefined;
  }
  await setStaleAutoTripClosed(now);
  return (await getAutoTripState()) === null ? setIdleModeResumed('auto trip ended') : undefined;
};

export const setStandstillTripsClosed = (): Promise<undefined> =>
  getQueued(async () => {
    const now = Date.now();
    await setAutoStandstillChecked(now);
    return setManualStandstillChecked(now);
  });

setInterval(() => void setStandstillTripsClosed().catch(() => undefined), CHECK_INTERVAL_MS);
