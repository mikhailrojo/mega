import * as Notifications from 'expo-notifications';
import type { ForecastNight } from '../api/forecast';
import { LIKELY_CHANCE } from '../constants/forecast';
import { STRINGS, getAfterTimeText } from '../constants/strings';
import { formatTime } from '../forecast/format';
import { getAppState, setAppState } from '../storage/app-state';

export const setForegroundNotificationHandler = (): undefined => {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
  return undefined;
};

export const requestNotificationPermission = async (): Promise<boolean> =>
  (await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true } })).granted;

export const getIsNotificationPermissionGranted = async (): Promise<boolean> => (await Notifications.getPermissionsAsync()).granted;

const scheduleAlert = (night: ForecastNight & { windowStart: string; windowEnd: string }, nowMs: number): Promise<string> => {
  const windowStartMs = Date.parse(night.windowStart);
  if (nowMs < windowStartMs) {
    return Notifications.scheduleNotificationAsync({
      content: { title: STRINGS.pushTonightTitle, body: getAfterTimeText(formatTime(night.windowStart)), sound: 'default' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(windowStartMs) },
    });
  }
  return Notifications.scheduleNotificationAsync({
    content: { title: STRINGS.pushNowTitle, body: STRINGS.pushNowBody, sound: 'default' },
    trigger: null,
  });
};

export const setTonightAlert = async (tonight: ForecastNight | undefined, nowMs: number): Promise<undefined> => {
  if (!tonight || tonight.chance < LIKELY_CHANCE || !tonight.windowStart || !tonight.windowEnd) {
    return undefined;
  }
  if (nowMs >= Date.parse(tonight.windowEnd) || !(await getIsNotificationPermissionGranted())) {
    return undefined;
  }
  const { notifiedNightDates } = await getAppState();
  if (notifiedNightDates.includes(tonight.date)) {
    return undefined;
  }
  await scheduleAlert({ ...tonight, windowStart: tonight.windowStart, windowEnd: tonight.windowEnd }, nowMs);
  await setAppState({ notifiedNightDates: [...notifiedNightDates, tonight.date] });
  return undefined;
};
