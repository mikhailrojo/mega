import AlarmKit, { useAlarms as useAlarmKitAlarms } from 'react-native-ios-alarmkit';
import type { AlarmsState, EngineAlarmRequest } from './alarm-engine.types';
import { COLORS } from '../constants';

export const getIsAlarmSupported = (): boolean => AlarmKit.isSupported;

export const requestAlarmAuthorization = (): Promise<boolean> => AlarmKit.requestAuthorization();

export const scheduleAlarm = async ({ id, time, weekdays, title, soundFileName }: EngineAlarmRequest): Promise<string | null> => {
  const scheduledAlarm = await AlarmKit.scheduleAlarm(id, {
    hour: time.hour,
    minute: time.minute,
    title,
    sound: soundFileName,
    tintColor: COLORS.sun,
    ...(weekdays.length > 0 ? { weekdays } : {}),
  });
  return scheduledAlarm?.id ?? null;
};

export const cancelAlarm = async (alarmId: string): Promise<undefined> => {
  await AlarmKit.cancel(alarmId);
  return undefined;
};

export const useAlarms: () => AlarmsState = useAlarmKitAlarms;
