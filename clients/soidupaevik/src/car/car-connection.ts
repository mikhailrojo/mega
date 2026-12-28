import { AppState, Platform } from 'react-native';

import { addCarConnectionListener, getIsCarConnected, type CarConnectionChange } from '../../modules/car-connection';
import { ANALYTICS_EVENTS, track } from '../analytics/track';
import { setEventLogged } from '../diagnostics/event-log';
import { getProfile } from '../storage/profile';
import { getAccessLevel, setTrackingForLevel, setTrackingStarted } from '../tracking/tracking';
import { getQueued } from '../tracking/trip-queue';
import { getManualTripState, setCarTripFinished, setCarTripStarted, type CarTripSource } from '../trips/trip-service';
import { setCarConnectionLogged } from './car-diagnostics';

const ACTIVE_APP_STATE = 'active';
const ANDROID_PLATFORM = 'android';
const CAR_SYSTEM_NAME = Platform.OS === ANDROID_PLATFORM ? 'Android Auto' : 'CarPlay';

const setCarTripStartedOnce = async (source: CarTripSource): Promise<undefined> => {
  const profile = await getProfile();
  if (!profile.isOnboarded || (await getManualTripState()) !== null) {
    return undefined;
  }
  await setCarTripStarted(source);
  if ((await getAccessLevel()) !== 'none') {
    await setTrackingStarted(true).catch(() => setEventLogged('location updates could not start in background'));
  }
  return undefined;
};

export const setCarTripBegun = (source: CarTripSource): Promise<undefined> => getQueued(() => setCarTripStartedOnce(source));

const setCarTripStopped = async (reason: 'carplay' | 'shortcut'): Promise<undefined> => {
  await setCarTripFinished(reason);
  const manualState = await getManualTripState();
  const isTripActive = manualState !== null && manualState.endedAt === undefined;
  return setTrackingForLevel(await getAccessLevel(), isTripActive);
};

export const setCarTripEnded = (reason: 'carplay' | 'shortcut'): Promise<undefined> => getQueued(() => setCarTripStopped(reason));

const setCarConnected = async (): Promise<undefined> => {
  track(ANALYTICS_EVENTS.carplayConnected);
  return setCarTripBegun('carplay');
};

const setCarChanged = async (change: CarConnectionChange): Promise<undefined> => {
  await setCarConnectionLogged(change.isConnected, Date.now());
  await setEventLogged(`${CAR_SYSTEM_NAME} ${change.isConnected ? 'connected' : 'disconnected'}`);
  if (change.isConnected) {
    return setCarConnected();
  }
  track(ANALYTICS_EVENTS.carplayDisconnected);
  return setCarTripEnded('carplay');
};

let lastKnownConnection = getIsCarConnected();

const setCarConnection = (isConnected: boolean): undefined => {
  if (isConnected === lastKnownConnection) {
    return undefined;
  }
  lastKnownConnection = isConnected;
  void setCarChanged({ isConnected }).catch(() => undefined);
  return undefined;
};

addCarConnectionListener((change) => setCarConnection(change.isConnected));

AppState.addEventListener('change', (state) => {
  if (state === ACTIVE_APP_STATE) {
    setCarConnection(getIsCarConnected());
  }
});
