import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';

import { getAlertDecision } from './alert-decision';
import { ANALYTICS_EVENTS, track } from './analytics/track';
import { LOCATION_TASK_NAME, NOT_ALERTED } from './constants';
import { STRINGS_BY_LANGUAGE } from './i18n/strings';
import { sendSpeedAlert } from './notifications';
import { getStoredLanguage } from './settings/settings-storage';
import { getSpeedKmh } from './speed';
import { getSpeedLimit } from './speed-limit-storage';
import { setTripPoint } from './trips/trip-storage';

type LocationTaskData = {
  locations: Location.LocationObject[];
};

let alertedLevel = NOT_ALERTED;

TaskManager.defineTask<LocationTaskData>(LOCATION_TASK_NAME, async ({ data, error }) => {
  if (error) {
    return;
  }
  const location = data.locations.at(-1);
  if (location === undefined) {
    return;
  }
  const speedKmh = getSpeedKmh(location);
  if (speedKmh === undefined) {
    return;
  }
  const limitKmh = await getSpeedLimit();
  const decision = getAlertDecision({ speedKmh, limitKmh, alertedLevel });
  alertedLevel = decision.nextAlertedLevel;
  if (decision.shouldAlert) {
    await sendSpeedAlert(speedKmh, limitKmh, STRINGS_BY_LANGUAGE[await getStoredLanguage()]);
    track(ANALYTICS_EVENTS.speedAlert, { limitKmh, overKmh: speedKmh - limitKmh });
  }
  await setTripPoint({
    recordedAt: location.timestamp,
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
    speedKmh,
    limitKmh,
    isOver: alertedLevel !== NOT_ALERTED,
  });
});
