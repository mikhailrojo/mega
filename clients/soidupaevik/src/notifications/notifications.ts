import * as Notifications from 'expo-notifications';

export const setNotificationSetup = (): undefined => {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldPlaySound: false, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }),
  });
  return undefined;
};

export const getIsNotificationGranted = async (): Promise<boolean> => (await Notifications.getPermissionsAsync()).granted;

export const getRequestedNotifications = async (): Promise<boolean> => {
  const permission = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true } });
  return permission.granted;
};

export const setCarConnectedNotification = (title: string, body: string): Promise<string> =>
  Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: null,
  });
