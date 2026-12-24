import type { Alarm, Weekday } from 'react-native-ios-alarmkit';
import { HOURS_PER_DAY, MINUTES_PER_HOUR } from '../constants';
import type { AlarmTime } from '../alarms/alarm-format';

export type NextAlarm = {
  alarmId: string;
  time: AlarmTime;
  weekdays: Weekday[];
  firesAt: Date;
};

const DAYS_PER_WEEK = 7;
const MILLISECONDS_PER_MINUTE = 60000;
const MINUTES_PER_DAY = HOURS_PER_DAY * MINUTES_PER_HOUR;
const JS_WEEKDAYS: Weekday[] = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

const getMinutesUntil = (time: AlarmTime, weekdays: Weekday[], now: Date): number => {
  const nowMinuteOfDay = now.getHours() * MINUTES_PER_HOUR + now.getMinutes();
  const alarmMinuteOfDay = time.hour * MINUTES_PER_HOUR + time.minute;
  const dayOffsets = Array.from({ length: DAYS_PER_WEEK + 1 }, (_, dayOffset) => dayOffset).filter((dayOffset) => {
    const isTodayPassed = dayOffset === 0 && alarmMinuteOfDay <= nowMinuteOfDay;
    const weekday = JS_WEEKDAYS.at((now.getDay() + dayOffset) % DAYS_PER_WEEK);
    const isAllowedDay = weekdays.length === 0 || (weekday !== undefined && weekdays.includes(weekday));
    return !isTodayPassed && isAllowedDay;
  });
  const firstDayOffset = dayOffsets.at(0) ?? DAYS_PER_WEEK;
  return firstDayOffset * MINUTES_PER_DAY + alarmMinuteOfDay - nowMinuteOfDay;
};

export const getNextAlarm = (alarms: Alarm[], now: Date): NextAlarm | null =>
  alarms.reduce<NextAlarm | null>((nextAlarm, alarm) => {
    if (alarm.schedule?.type !== 'relative' || alarm.state !== 'scheduled') {
      return nextAlarm;
    }
    const time = { hour: alarm.schedule.hour, minute: alarm.schedule.minute };
    const weekdays = alarm.schedule.weekdays ?? [];
    const firesAt = new Date(
      Math.floor(now.getTime() / MILLISECONDS_PER_MINUTE) * MILLISECONDS_PER_MINUTE +
        getMinutesUntil(time, weekdays, now) * MILLISECONDS_PER_MINUTE,
    );
    return !nextAlarm || firesAt < nextAlarm.firesAt ? { alarmId: alarm.id, time, weekdays, firesAt } : nextAlarm;
  }, null);
