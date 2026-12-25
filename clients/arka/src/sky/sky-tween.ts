import { HOURS_PER_DAY, MINUTES_PER_HOUR } from '../constants';
import type { AlarmTime } from '../alarms/alarm-format';

const MINUTES_PER_DAY = HOURS_PER_DAY * MINUTES_PER_HOUR;
const HALF_DAY_MINUTES = MINUTES_PER_DAY / 2;

const getWrappedMinute = (minute: number): number => ((minute % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;

export const getEasedProgress = (progress: number): number => 1 - (1 - progress) ** 3;

export const getTweenedMinute = (fromMinute: number, toMinute: number, progress: number): number => {
  const shortestDelta = getWrappedMinute(toMinute - fromMinute + HALF_DAY_MINUTES) - HALF_DAY_MINUTES;
  return getWrappedMinute(fromMinute + shortestDelta * progress);
};

export const getTimeFromMinute = (minuteOfDay: number): AlarmTime => ({
  hour: Math.floor(minuteOfDay / MINUTES_PER_HOUR),
  minute: minuteOfDay % MINUTES_PER_HOUR,
});
