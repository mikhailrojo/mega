import type { Weekday } from 'react-native-ios-alarmkit';
import { HOURS_PER_DAY, MINUTES_PER_HOUR, WEEKDAY_OPTIONS } from '../constants';

const TIME_PART_LENGTH = 2;
const ALL_WEEKDAYS_COUNT = 7;
const ONCE_LABEL = 'Один раз';
const EVERY_DAY_LABEL = 'Каждый день';

export type AlarmTime = { hour: number; minute: number };

const padTimePart = (value: number): string => String(value).padStart(TIME_PART_LENGTH, '0');

export const formatAlarmTime = ({ hour, minute }: AlarmTime): string =>
  `${padTimePart(hour)}:${padTimePart(minute)}`;

export const getShiftedTime = ({ hour, minute }: AlarmTime, minuteDelta: number): AlarmTime => {
  const minutesPerDay = HOURS_PER_DAY * MINUTES_PER_HOUR;
  const totalMinutes =
    (((hour * MINUTES_PER_HOUR + minute + minuteDelta) % minutesPerDay) + minutesPerDay) %
    minutesPerDay;
  return { hour: Math.floor(totalMinutes / MINUTES_PER_HOUR), minute: totalMinutes % MINUTES_PER_HOUR };
};

export const formatWeekdays = (weekdays: Weekday[]): string => {
  if (weekdays.length === 0) {
    return ONCE_LABEL;
  }
  if (weekdays.length === ALL_WEEKDAYS_COUNT) {
    return EVERY_DAY_LABEL;
  }
  return WEEKDAY_OPTIONS.filter((option) => weekdays.includes(option.weekday))
    .map((option) => option.label)
    .join(', ');
};

export const getToggledWeekdays = (weekdays: Weekday[], weekday: Weekday): Weekday[] =>
  weekdays.includes(weekday)
    ? weekdays.filter((selectedWeekday) => selectedWeekday !== weekday)
    : [...weekdays, weekday];
