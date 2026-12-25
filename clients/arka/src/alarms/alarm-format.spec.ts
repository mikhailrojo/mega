import { describe, expect, it } from 'vitest';
import {
  formatAlarmTime,
  formatWeekdays,
  getAlarmTimeDate,
  getToggledWeekdays,
} from './alarm-format';
import { STRINGS_BY_LANGUAGE } from '../i18n/strings';

const RU_STRINGS = STRINGS_BY_LANGUAGE.ru;

describe('formatAlarmTime', () => {
  it('pads hours and minutes', () => {
    expect(formatAlarmTime({ hour: 7, minute: 5 })).toBe('07:05');
  });
});

describe('getAlarmTimeDate', () => {
  it('puts the alarm time on the given day', () => {
    const alarmDate = getAlarmTimeDate({ hour: 6, minute: 45 }, new Date(2026, 11, 25, 23, 10, 30));
    expect([alarmDate.getFullYear(), alarmDate.getMonth(), alarmDate.getDate()]).toEqual([2026, 11, 25]);
    expect([alarmDate.getHours(), alarmDate.getMinutes(), alarmDate.getSeconds()]).toEqual([6, 45, 0]);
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
