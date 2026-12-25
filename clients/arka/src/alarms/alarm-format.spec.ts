import { describe, expect, it } from 'vitest';
import {
  formatAlarmTime,
  formatWeekdays,
  getAlarmTimeDate,
  getRoundedTime,
  getShiftedTime,
  getStepMinuteDelta,
  getToggledWeekdays,
} from './alarm-format';
import { STRINGS_BY_LANGUAGE } from '../i18n/strings';

const RU_STRINGS = STRINGS_BY_LANGUAGE.ru;

describe('formatAlarmTime', () => {
  it('pads hours and minutes', () => {
    expect(formatAlarmTime({ hour: 7, minute: 5 })).toBe('07:05');
  });
});

describe('getShiftedTime', () => {
  it('wraps forward past midnight', () => {
    expect(getShiftedTime({ hour: 23, minute: 55 }, 10)).toEqual({ hour: 0, minute: 5 });
  });

  it('wraps backward past midnight', () => {
    expect(getShiftedTime({ hour: 0, minute: 0 }, -60)).toEqual({ hour: 23, minute: 0 });
  });
});

describe('getRoundedTime', () => {
  it('rounds the current time to the nearest step and wraps past midnight', () => {
    expect(getRoundedTime(new Date(2026, 11, 25, 14, 22), 5)).toEqual({ hour: 14, minute: 20 });
    expect(getRoundedTime(new Date(2026, 11, 25, 14, 23), 5)).toEqual({ hour: 14, minute: 25 });
    expect(getRoundedTime(new Date(2026, 11, 25, 23, 58), 5)).toEqual({ hour: 0, minute: 0 });
  });
});

describe('getAlarmTimeDate', () => {
  it('puts the alarm time on the given day', () => {
    const alarmDate = getAlarmTimeDate({ hour: 6, minute: 45 }, new Date(2026, 11, 25, 23, 10, 30));
    expect([alarmDate.getFullYear(), alarmDate.getMonth(), alarmDate.getDate()]).toEqual([2026, 11, 25]);
    expect([alarmDate.getHours(), alarmDate.getMinutes(), alarmDate.getSeconds()]).toEqual([6, 45, 0]);
  });
});

describe('getStepMinuteDelta', () => {
  it('adds a step on increment and takes it away on decrement', () => {
    expect(getStepMinuteDelta('increment', 5)).toBe(5);
    expect(getStepMinuteDelta('decrement', 5)).toBe(-5);
  });
});

describe('formatWeekdays', () => {
  it('describes one-time, every day and selected days in week order', () => {
    expect(formatWeekdays([], RU_STRINGS)).toBe('Один раз');
    expect(
      formatWeekdays(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'], RU_STRINGS),
    ).toBe('Каждый день');
    expect(formatWeekdays(['friday', 'monday'], STRINGS_BY_LANGUAGE.et)).toBe('E, R');
    expect(formatWeekdays(['friday', 'monday'], RU_STRINGS)).toBe('Пн, Пт');
  });
});

describe('getToggledWeekdays', () => {
  it('adds and removes a weekday', () => {
    expect(getToggledWeekdays(['monday'], 'friday')).toEqual(['monday', 'friday']);
    expect(getToggledWeekdays(['monday', 'friday'], 'monday')).toEqual(['friday']);
  });
});
