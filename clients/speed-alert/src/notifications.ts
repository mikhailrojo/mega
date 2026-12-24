import * as Notifications from 'expo-notifications';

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

export const sendSpeedAlert = (speedKmh: number, limitKmh: number): Promise<string> =>
  Notifications.scheduleNotificationAsync({
    content: {
      title: 'Скорость превышена',
      body: `${speedKmh} км/ч при лимите ${limitKmh}`,
      sound: 'default',
      interruptionLevel: 'timeSensitive',
    },
    trigger: null,
  });
