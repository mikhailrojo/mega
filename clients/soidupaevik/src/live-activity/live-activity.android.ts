import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';

import type { TripActivityProps } from './TripActivity';

export { getActivityMinutesText } from './activity-minutes';

const TRIP_NOTIFICATION_ID = 'trip-in-progress';
const TRIP_CHANNEL_ID = 'trip-in-progress';
const TRIP_CHANNEL_NAME = 'Oma Auto';

const getTripNotificationTitle = (props: TripActivityProps): string => `${props.title} · ${props.kmText} ${props.kmLabel} · ${props.euroText} · ${props.minutesText}`;

const setTripNotification = async (props: TripActivityProps): Promise<undefined> => {
  try {
    if (!(await Notifications.getPermissionsAsync()).granted) {
      return undefined;
    }
    await Notifications.setNotificationChannelAsync(TRIP_CHANNEL_ID, {
      name: TRIP_CHANNEL_NAME,
      importance: AndroidImportance.LOW,
      sound: null,
      vibrationPattern: null,
      enableVibrate: false,
    });
    await Notifications.scheduleNotificationAsync({
      identifier: TRIP_NOTIFICATION_ID,
      content: { title: getTripNotificationTitle(props), body: props.subtitle, sticky: true, autoDismiss: false },
      trigger: { channelId: TRIP_CHANNEL_ID },
    });
  } catch {
    return undefined;
  }
  return undefined;
};

export const setTripActivityStarted = (props: TripActivityProps): undefined => {
  void setTripNotification(props);
  return undefined;
};

export const setTripActivityProps = (props: TripActivityProps): Promise<undefined> => setTripNotification(props);

export const setTripActivityEnded = async (): Promise<undefined> => {
  try {
    await Notifications.dismissNotificationAsync(TRIP_NOTIFICATION_ID);
  } catch {
    return undefined;
  }
  return undefined;
};

export const setTripActivityShown = (props: TripActivityProps, _tripStartedAt: number): Promise<undefined> => setTripNotification(props);
