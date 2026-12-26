import type { Weekday } from 'react-native-ios-alarmkit';
import { randomUUID } from 'expo-crypto';
import type { AlarmSound } from '../sounds/alarm-sound';
import { getIsSoundDownloaded, getSoundFile, setSoundDownloaded } from '../sounds/alarm-sounds';
import { setAlarmLabel } from './alarm-labels';
import type { AlarmTime } from './alarm-format';
import { getIsAlarmSupported, requestAlarmAuthorization, scheduleAlarm } from './alarm-engine';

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
  stopLabel: string;
};

export const setSoundAlarm = async ({ time, weekdays, sound, deviceUuid, stopLabel }: SoundAlarmRequest): Promise<string> => {
  if (!getIsAlarmSupported()) {
    throw new Error(AlarmErrorCode.NOT_SUPPORTED);
  }
  const isAuthorized = await requestAlarmAuthorization();
  if (!isAuthorized) {
    throw new Error(AlarmErrorCode.NOT_AUTHORIZED);
  }
  if (!getIsSoundDownloaded(sound)) {
    await setSoundDownloaded(sound, deviceUuid);
  }
  const scheduledAlarmId = await scheduleAlarm({
    id: randomUUID(),
    time,
    weekdays,
    title: sound.title,
    soundFileName: sound.fileName,
    soundUri: getSoundFile(sound).uri,
    stopLabel,
  });
  if (!scheduledAlarmId) {
    throw new Error(AlarmErrorCode.NOT_SCHEDULED);
  }
  await setAlarmLabel(scheduledAlarmId, sound.title);
  return scheduledAlarmId;
};
