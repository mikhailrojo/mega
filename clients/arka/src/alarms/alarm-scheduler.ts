import AlarmKit from 'react-native-ios-alarmkit';
import type { Weekday } from 'react-native-ios-alarmkit';
import { randomUUID } from 'expo-crypto';
import type { AlarmSound } from '../sounds/alarm-sound';
import { getIsSoundDownloaded, setSoundDownloaded } from '../sounds/alarm-sounds';
import { setAlarmLabel } from './alarm-labels';
import type { AlarmTime } from './alarm-format';
import { COLORS } from '../constants';

export enum AlarmErrorCode {
  NOT_SUPPORTED = 'ALARM_NOT_SUPPORTED',
  NOT_AUTHORIZED = 'ALARM_NOT_AUTHORIZED',
  NOT_SCHEDULED = 'ALARM_NOT_SCHEDULED',
}

type SoundAlarmRequest = {
  time: AlarmTime;
  weekdays: Weekday[];
  sound: AlarmSound;
  deviceUuid: string;
};

export const setSoundAlarm = async ({ time, weekdays, sound, deviceUuid }: SoundAlarmRequest): Promise<string> => {
  if (!AlarmKit.isSupported) {
    throw new Error(AlarmErrorCode.NOT_SUPPORTED);
  }
  const isAuthorized = await AlarmKit.requestAuthorization();
  if (!isAuthorized) {
    throw new Error(AlarmErrorCode.NOT_AUTHORIZED);
  }
  if (!getIsSoundDownloaded(sound)) {
    await setSoundDownloaded(sound, deviceUuid);
  }
  const scheduledAlarm = await AlarmKit.scheduleAlarm(randomUUID(), {
    hour: time.hour,
    minute: time.minute,
    title: sound.title,
    sound: sound.fileName,
    tintColor: COLORS.sun,
    ...(weekdays.length > 0 ? { weekdays } : {}),
  });
  if (!scheduledAlarm) {
    throw new Error(AlarmErrorCode.NOT_SCHEDULED);
  }
  await setAlarmLabel(scheduledAlarm.id, sound.title);
  return scheduledAlarm.id;
};
