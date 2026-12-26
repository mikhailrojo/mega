import type { Alarm, Weekday } from 'react-native-ios-alarmkit';
import type { AlarmTime } from './alarm-format';

export type EngineAlarmRequest = {
  id: string;
  time: AlarmTime;
  weekdays: Weekday[];
  title: string;
  soundFileName: string;
  soundUri: string;
  stopLabel: string;
};

export type AlarmsState = { alarms: Alarm[] };
