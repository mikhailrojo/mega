import { describe, expect, it } from 'vitest';
import type { Alarm, Weekday } from 'react-native-ios-alarmkit';
import { getNextAlarm } from './next-alarm';

const getAlarm = (alarmId: string, hour: number, minute: number, weekdays?: Weekday[]): Alarm => ({
  id: alarmId,
  state: 'scheduled',
  countdownDuration: null,
  schedule: { type: 'relative', hour, minute, ...(weekdays ? { weekdays } : {}) },
});

const WEDNESDAY_NOON = new Date(2026, 11, 23, 12, 0);

describe('getNextAlarm', () => {
  it('returns null without scheduled alarms', () => {
    expect(getNextAlarm([], WEDNESDAY_NOON)).toBeNull();
  });

  it('picks today when the time is still ahead and tomorrow when it has passed', () => {
    expect(getNextAlarm([getAlarm('later', 18, 30)], WEDNESDAY_NOON)?.firesAt).toEqual(new Date(2026, 11, 23, 18, 30));
    expect(getNextAlarm([getAlarm('passed', 7, 0)], WEDNESDAY_NOON)?.firesAt).toEqual(new Date(2026, 11, 24, 7, 0));
  });

  it('respects weekdays and chooses the earliest alarm', () => {
    const nextAlarm = getNextAlarm(
      [getAlarm('saturday', 9, 0, ['saturday']), getAlarm('friday', 6, 45, ['friday'])],
      WEDNESDAY_NOON,
    );
    expect(nextAlarm?.alarmId).toBe('friday');
    expect(nextAlarm?.firesAt).toEqual(new Date(2026, 11, 25, 6, 45));
  });

  it('skips alarms that are not scheduled', () => {
    expect(getNextAlarm([{ ...getAlarm('alerting', 18, 0), state: 'alerting' }], WEDNESDAY_NOON)).toBeNull();
  });
});
