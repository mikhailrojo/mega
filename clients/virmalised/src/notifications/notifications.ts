import * as Notifications from 'expo-notifications';
import { Linking } from 'react-native';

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

export const setNotificationsEnabled = async (): Promise<boolean> => {
  const permission = await Notifications.getPermissionsAsync();
  if (permission.granted) {
    await Linking.openSettings();
    return true;
  }
  if (permission.canAskAgain) {
    return requestNotificationPermission();
  }
  await Linking.openSettings();
  return false;
};
