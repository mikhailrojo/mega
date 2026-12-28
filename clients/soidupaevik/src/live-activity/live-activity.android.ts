import { AppState } from 'react-native';

import { setTripNotificationHidden, setTripNotificationShown } from '../../modules/android-trip';
import { setTileTripState } from '../../modules/shortcut-intents';
import { LOCATION_TASK_NAME } from '../constants';
import { getStrings } from '../i18n/language';
import { getProfile } from '../storage/profile';
import type { TripActivityProps } from './TripActivity';

export { getActivityMinutesText } from './activity-minutes';

const ACTIVE_APP_STATE = 'active';

let lastTripStartedAt = Date.now();

const setTileStateSent = async (isTripActive: boolean | null): Promise<undefined> => {
  const strings = getStrings(await getProfile());
  setTileTripState(isTripActive, strings.startTrip, strings.finishTrip);
  return undefined;
};

const setTripNotification = (props: TripActivityProps, startedAt: number): undefined => {
  lastTripStartedAt = startedAt;
  setTripNotificationShown({
    title: props.title,
    text: `${props.kmText} ${props.kmLabel} · ${props.euroText} · ${props.minutesText}`,
    chipText: `${props.kmText} ${props.kmLabel}`,
    startedAt,
    taskName: LOCATION_TASK_NAME,
  });
  void setTileStateSent(true).catch(() => undefined);
  return undefined;
};

export const setTripActivityStarted = (props: TripActivityProps): undefined => setTripNotification(props, Date.now());

export const setTripActivityProps = async (props: TripActivityProps): Promise<undefined> => setTripNotification(props, lastTripStartedAt);

export const setTripActivityEnded = async (): Promise<undefined> => {
  setTripNotificationHidden();
  await setTileStateSent(false).catch(() => undefined);
  return undefined;
};

export const setTripActivityShown = async (props: TripActivityProps, tripStartedAt: number): Promise<undefined> => setTripNotification(props, tripStartedAt);

export const setStoppedActivityShown = (_props: TripActivityProps): undefined => undefined;

AppState.addEventListener('change', (state) => {
  if (state === ACTIVE_APP_STATE) {
    void setTileStateSent(null).catch(() => undefined);
  }
});

void setTileStateSent(null).catch(() => undefined);
