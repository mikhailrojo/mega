import { describe, expect, it } from 'vitest';
import {
  formatAlarmTime,
  formatWeekdays,
  getShiftedTime,
  getToggledWeekdays,
} from './alarm-format';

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

describe('formatWeekdays', () => {
  it('describes one-time, every day and selected days in week order', () => {
    expect(formatWeekdays([])).toBe('Один раз');
    expect(
      formatWeekdays(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']),
    ).toBe('Каждый день');
    expect(formatWeekdays(['friday', 'monday'])).toBe('Пн, Пт');
  });
});

describe('getToggledWeekdays', () => {
  it('adds and removes a weekday', () => {
    expect(getToggledWeekdays(['monday'], 'friday')).toEqual(['monday', 'friday']);
    expect(getToggledWeekdays(['monday', 'friday'], 'monday')).toEqual(['friday']);
  });
});
