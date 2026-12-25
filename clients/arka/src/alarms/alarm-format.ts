import type { Weekday } from 'react-native-ios-alarmkit';
import { HOURS_PER_DAY, MINUTES_PER_HOUR, WEEKDAYS } from '../constants';
import type { Strings } from '../i18n/strings';

const TIME_PART_LENGTH = 2;
const ALL_WEEKDAYS_COUNT = 7;

export type AlarmTime = { hour: number; minute: number };

const padTimePart = (value: number): string => String(value).padStart(TIME_PART_LENGTH, '0');

export const formatAlarmTime = ({ hour, minute }: AlarmTime): string =>
  `${padTimePart(hour)}:${padTimePart(minute)}`;

const INCREMENT_ACTION = 'increment';

export const getShiftedTime = ({ hour, minute }: AlarmTime, minuteDelta: number): AlarmTime => {
  const minutesPerDay = HOURS_PER_DAY * MINUTES_PER_HOUR;
  const totalMinutes =
    (((hour * MINUTES_PER_HOUR + minute + minuteDelta) % minutesPerDay) + minutesPerDay) %
    minutesPerDay;
  return { hour: Math.floor(totalMinutes / MINUTES_PER_HOUR), minute: totalMinutes % MINUTES_PER_HOUR };
};

export const getRoundedTime = (date: Date, minuteStep: number): AlarmTime =>
  getShiftedTime(
    { hour: 0, minute: 0 },
    Math.round((date.getHours() * MINUTES_PER_HOUR + date.getMinutes()) / minuteStep) * minuteStep,
  );

export const getAlarmTimeDate = ({ hour, minute }: AlarmTime, day: Date): Date =>
  new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute);

export const getStepMinuteDelta = (actionName: string, minuteStep: number): number =>
  actionName === INCREMENT_ACTION ? minuteStep : -minuteStep;

export const formatWeekdays = (weekdays: Weekday[], strings: Strings): string => {
  if (weekdays.length === 0) {
    return strings.once;
  }
  if (weekdays.length === ALL_WEEKDAYS_COUNT) {
    return strings.everyDay;
  }
  return WEEKDAYS.filter((weekday) => weekdays.includes(weekday))
    .map((weekday) => strings.weekdays[weekday])
    .join(', ');
};

export const getToggledWeekdays = (weekdays: Weekday[], weekday: Weekday): Weekday[] =>
  weekdays.includes(weekday)
    ? weekdays.filter((selectedWeekday) => selectedWeekday !== weekday)
    : [...weekdays, weekday];
