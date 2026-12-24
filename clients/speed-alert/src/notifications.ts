import * as Notifications from 'expo-notifications';

import type { Strings } from './i18n/strings';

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

export const sendSpeedAlert = (speedKmh: number, limitKmh: number, strings: Strings): Promise<string> =>
  Notifications.scheduleNotificationAsync({
    content: {
      title: strings.alertTitle,
      body: strings.getAlertBody(speedKmh, limitKmh),
      sound: 'default',
      interruptionLevel: 'timeSensitive',
    },
    trigger: null,
  });
