import AlarmKit from 'react-native-ios-alarmkit';
import type { Weekday } from 'react-native-ios-alarmkit';
import { randomUUID } from 'expo-crypto';
import type { Track } from '../api/track';
import { getIsSoundDownloaded, setSoundDownloaded } from '../sounds/alarm-sounds';
import { setAlarmLabel } from './alarm-labels';
import type { AlarmTime } from './alarm-format';
import { COLORS } from '../constants';

export const ALARM_ERROR = {
  NOT_SUPPORTED: 'Нужен iPhone с iOS 26 или новее',
  NOT_AUTHORIZED: 'Разреши будильники в Настройках → Ärka',
  NOT_SCHEDULED: 'Не получилось поставить будильник',
};

type TrackAlarmRequest = {
  time: AlarmTime;
  weekdays: Weekday[];
  track: Track;
  deviceUuid: string;
};

export const setTrackAlarm = async ({
  time,
  weekdays,
  track,
  deviceUuid,
}: TrackAlarmRequest): Promise<string> => {
  if (!AlarmKit.isSupported) {
    throw new Error(ALARM_ERROR.NOT_SUPPORTED);
  }
  const isAuthorized = await AlarmKit.requestAuthorization();
  if (!isAuthorized) {
    throw new Error(ALARM_ERROR.NOT_AUTHORIZED);
  }
  if (!getIsSoundDownloaded(track)) {
    await setSoundDownloaded(track, deviceUuid);
  }
  const scheduledAlarm = await AlarmKit.scheduleAlarm(randomUUID(), {
    hour: time.hour,
    minute: time.minute,
    title: track.title,
    sound: track.fileName,
    tintColor: COLORS.sun,
    ...(weekdays.length > 0 ? { weekdays } : {}),
  });
  if (!scheduledAlarm) {
    throw new Error(ALARM_ERROR.NOT_SCHEDULED);
  }
  await setAlarmLabel(scheduledAlarm.id, track.title);
  return scheduledAlarm.id;
};
