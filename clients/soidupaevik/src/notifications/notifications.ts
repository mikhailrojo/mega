import * as Notifications from 'expo-notifications';

import { REVIEW_NOTIFICATION_DELAY_SECONDS, TRIP_REVIEW_CATEGORY, TRIP_REVIEW_PERSONAL_ACTION, TRIP_REVIEW_WORK_ACTION } from '../constants';
import { getKmText } from '../format';
import { STRINGS } from '../strings';

export type TripReviewData = {
  startedAt: number;
};

export const setNotificationSetup = async (): Promise<undefined> => {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldPlaySound: false, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }),
  });
  await Notifications.setNotificationCategoryAsync(TRIP_REVIEW_CATEGORY, [
    { identifier: TRIP_REVIEW_WORK_ACTION, buttonTitle: STRINGS.work, options: { opensAppToForeground: false } },
    { identifier: TRIP_REVIEW_PERSONAL_ACTION, buttonTitle: STRINGS.personal, options: { opensAppToForeground: false } },
  ]);
  return undefined;
};

export const getIsNotificationGranted = async (): Promise<boolean> => {
  const permission = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true } });
  return permission.granted;
};

export const setReviewNotification = (distanceKm: number, startedAt: number): Promise<string> =>
  Notifications.scheduleNotificationAsync({
    content: {
      title: STRINGS.getReviewTitle(getKmText(distanceKm)),
      body: STRINGS.reviewBody,
      categoryIdentifier: TRIP_REVIEW_CATEGORY,
      data: { startedAt },
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: REVIEW_NOTIFICATION_DELAY_SECONDS },
  });

export const removeScheduledNotification = async (notificationId: string): Promise<undefined> => {
  if (notificationId !== '') {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  }
  return undefined;
};
