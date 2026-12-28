import { AppState } from 'react-native';

import { addCarConnectionListener, getIsCarConnected, type CarConnectionChange } from '../../modules/car-connection';
import { ANALYTICS_EVENTS, track } from '../analytics/track';
import { setEventLogged } from '../diagnostics/event-log';
import { getStrings } from '../i18n/language';
import { getIsNotificationGranted, setCarConnectedNotification } from '../notifications/notifications';
import { getProfile } from '../storage/profile';
import { getAccessLevel, setTrackingStarted } from '../tracking/tracking';
import { getManualTripState, setCarTripFinished, setCarTripStarted } from '../trips/trip-service';
import { setCarConnectionLogged } from './car-diagnostics';

const ACTIVE_APP_STATE = 'active';

const setStartedNotificationSent = async (): Promise<undefined> => {
  if (AppState.currentState === ACTIVE_APP_STATE || !(await getIsNotificationGranted())) {
    return undefined;
  }
  const strings = getStrings((await getProfile()).language);
  await setCarConnectedNotification(strings.carTripStartedTitle, strings.carTripStartedBody);
  await setEventLogged('car trip notification sent');
  return undefined;
};

const setCarConnected = async (): Promise<undefined> => {
  track(ANALYTICS_EVENTS.carplayConnected);
  const profile = await getProfile();
  if (!profile.isOnboarded || (await getManualTripState()) !== null) {
    return undefined;
  }
  await setCarTripStarted();
  if ((await getAccessLevel()) !== 'none') {
    await setTrackingStarted(true).catch(() => setEventLogged('location updates could not start in background'));
  }
  return setStartedNotificationSent();
};

const setCarChanged = async (change: CarConnectionChange): Promise<undefined> => {
  await setCarConnectionLogged(change.isConnected, Date.now());
  await setEventLogged(change.isConnected ? 'CarPlay connected' : 'CarPlay disconnected');
  if (change.isConnected) {
    return setCarConnected();
  }
  track(ANALYTICS_EVENTS.carplayDisconnected);
  return setCarTripFinished();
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
