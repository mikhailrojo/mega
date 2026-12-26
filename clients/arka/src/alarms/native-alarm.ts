import type { Alarm, Weekday } from 'react-native-ios-alarmkit';
import type { NativeAlarm } from '../../modules/arka-alarm';
import { WEEKDAYS } from '../constants';

const FILE_URI_PREFIX = 'file://';

const getIsWeekday = (value: string): value is Weekday => WEEKDAYS.some((weekday) => weekday === value);

export const getAlarmFromNative = ({ id, hour, minute, weekdays }: NativeAlarm): Alarm => {
  const alarmWeekdays = weekdays.filter(getIsWeekday);
  return {
    id,
    state: 'scheduled',
    countdownDuration: null,
    schedule: { type: 'relative', hour, minute, ...(alarmWeekdays.length > 0 ? { weekdays: alarmWeekdays } : {}) },
  };
};

export const getFilePath = (fileUri: string): string =>
  decodeURIComponent(fileUri.startsWith(FILE_URI_PREFIX) ? fileUri.slice(FILE_URI_PREFIX.length) : fileUri);
