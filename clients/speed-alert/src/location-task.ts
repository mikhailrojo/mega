import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';

import { getAlertDecision } from './alert-decision';
import { ANALYTICS_EVENTS, track } from './analytics/track';
import { LOCATION_TASK_NAME, METERS_PER_SECOND_TO_KMH, NOT_ALERTED } from './constants';
import { STRINGS_BY_LANGUAGE } from './i18n/strings';
import { sendSpeedAlert } from './notifications';
import { getStoredLanguage } from './settings/settings-storage';
import { getSpeedLimit } from './speed-limit-storage';

type LocationTaskData = {
  locations: Location.LocationObject[];
};

let alertedLevel = NOT_ALERTED;

const getSpeedKmh = (location: Location.LocationObject | undefined): number | undefined => {
  const speedMetersPerSecond = location?.coords.speed;
  if (speedMetersPerSecond === undefined || speedMetersPerSecond === null || speedMetersPerSecond < 0) {
    return undefined;
  }
  return Math.round(speedMetersPerSecond * METERS_PER_SECOND_TO_KMH);
};

TaskManager.defineTask<LocationTaskData>(LOCATION_TASK_NAME, async ({ data, error }) => {
  if (error) {
    return;
  }
  const speedKmh = getSpeedKmh(data.locations.at(-1));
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
});
