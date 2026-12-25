import { describe, expect, it } from 'vitest';
import type { Alarm } from 'react-native-ios-alarmkit';
import { getWidgetProps, getWidgetTimeline } from './widget-props';
import { DEFAULT_SUN_TIMES } from '../sky/sun-times';
import { STRINGS_BY_LANGUAGE } from '../i18n/strings';

const STRINGS = STRINGS_BY_LANGUAGE.ru;
const WEDNESDAY_NOON = new Date(2026, 11, 23, 12, 0);
const ONE_TIME_ALARM: Alarm = {
  id: 'one-time',
  state: 'scheduled',
  countdownDuration: null,
  schedule: { type: 'relative', hour: 7, minute: 30 },
};

describe('getWidgetProps', () => {
  it('shows the next alarm with its sound and a dawn sky', () => {
    const widgetProps = getWidgetProps([ONE_TIME_ALARM], { 'one-time': 'Птицы' }, STRINGS, WEDNESDAY_NOON, DEFAULT_SUN_TIMES);
    expect(widgetProps).toMatchObject({ hasAlarm: true, timeLabel: '07:30', daysLabel: 'Один раз', soundTitle: 'Птицы' });
    expect(widgetProps.sunElevation).toBeGreaterThan(0);
  });

  it('shows an empty night state without alarms', () => {
    expect(getWidgetProps([], {}, STRINGS, WEDNESDAY_NOON, DEFAULT_SUN_TIMES)).toMatchObject({
      hasAlarm: false,
      emptyTitle: 'Утро свободно',
    });
  });
});

describe('getWidgetTimeline', () => {
  it('switches to the empty state one minute after a one-time alarm fires', () => {
    const timeline = getWidgetTimeline([ONE_TIME_ALARM], {}, STRINGS, WEDNESDAY_NOON, DEFAULT_SUN_TIMES);
    expect(timeline).toHaveLength(2);
    expect(timeline.at(1)?.date).toEqual(new Date(2026, 11, 24, 7, 31));
    expect(timeline.at(1)?.props.hasAlarm).toBe(false);
  });

  it('keeps a repeating alarm after it fires', () => {
    const repeatingAlarm: Alarm = { ...ONE_TIME_ALARM, schedule: { type: 'relative', hour: 7, minute: 30, weekdays: ['thursday', 'friday'] } };
    const timeline = getWidgetTimeline([repeatingAlarm], {}, STRINGS, WEDNESDAY_NOON, DEFAULT_SUN_TIMES);
    expect(timeline.at(1)?.props.hasAlarm).toBe(true);
  });
});
