import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import type { Alarm } from 'react-native-ios-alarmkit';
import { ArkaAlarm } from '../../modules/arka-alarm';
import type { AlarmsState, EngineAlarmRequest } from './alarm-engine.types';
import { getAlarmFromNative, getFilePath } from './native-alarm';

const ACTIVE_APP_STATE = 'active';
const ALARMS_CHANGE_EVENT = 'onAlarmsChange';

export const getIsAlarmSupported = (): boolean => ArkaAlarm !== null;

export const requestAlarmAuthorization = async (): Promise<boolean> => {
  if (!ArkaAlarm) {
    return false;
  }
  const notificationPermission = await ArkaAlarm.requestNotificationPermissions();
  return notificationPermission.granted && ArkaAlarm.getCanScheduleExactAlarms();
};

export const scheduleAlarm = async ({
  id,
  time,
  weekdays,
  title,
  soundUri,
  stopLabel,
}: EngineAlarmRequest): Promise<string | null> => {
  const nativeAlarm = await ArkaAlarm?.scheduleAlarm({
    id,
    hour: time.hour,
    minute: time.minute,
    weekdays,
    soundPath: getFilePath(soundUri),
    title,
    stopLabel,
  });
  return nativeAlarm?.id ?? null;
};

export const cancelAlarm = async (alarmId: string): Promise<undefined> => {
  await ArkaAlarm?.cancelAlarm(alarmId);
  return undefined;
};

export const useAlarms = (): AlarmsState => {
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  useEffect(() => {
    const nativeModule = ArkaAlarm;
    if (!nativeModule) {
      return;
    }
    const setNativeAlarms = () => {
      void nativeModule.getAlarms().then((nativeAlarms) => setAlarms(nativeAlarms.map(getAlarmFromNative)));
    };
    setNativeAlarms();
    const alarmsSubscription = nativeModule.addListener(ALARMS_CHANGE_EVENT, setNativeAlarms);
    const appStateSubscription = AppState.addEventListener('change', (appState) => {
      if (appState === ACTIVE_APP_STATE) {
        setNativeAlarms();
      }
    });
    return () => {
      alarmsSubscription.remove();
      appStateSubscription.remove();
    };
  }, []);
  return { alarms };
};
