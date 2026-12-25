import type { Alarm } from 'react-native-ios-alarmkit';
import { formatAlarmTime, formatWeekdays } from '../alarms/alarm-format';
import type { AlarmLabels } from '../alarms/alarm-labels';
import { getSkyColors, getSunElevation } from '../sky/sky-palette';
import type { SunTimes } from '../sky/sun-times';
import type { Strings } from '../i18n/strings';
import { getNextAlarm } from './next-alarm';

export type ArkaWidgetProps = {
  hasAlarm: boolean;
  timeLabel: string;
  daysLabel: string;
  soundTitle: string;
  emptyTitle: string;
  emptyHint: string;
  skyColors: string[];
  sunElevation: number;
};

export type WidgetTimelineEntry = { date: Date; props: ArkaWidgetProps };

const EMPTY_SKY_TIME = { hour: 23, minute: 0 };
const MILLISECONDS_PER_MINUTE = 60000;

export const getWidgetProps = (
  alarms: Alarm[],
  alarmLabels: AlarmLabels,
  strings: Strings,
  now: Date,
  sunTimes: SunTimes,
): ArkaWidgetProps => {
  const nextAlarm = getNextAlarm(alarms, now);
  const skyTime = nextAlarm?.time ?? EMPTY_SKY_TIME;
  return {
    hasAlarm: nextAlarm !== null,
    timeLabel: nextAlarm ? formatAlarmTime(nextAlarm.time) : '',
    daysLabel: nextAlarm ? formatWeekdays(nextAlarm.weekdays, strings) : '',
    soundTitle: nextAlarm ? (alarmLabels[nextAlarm.alarmId] ?? strings.unknownTrack) : '',
    emptyTitle: strings.widgetEmptyTitle,
    emptyHint: strings.widgetEmptyHint,
    skyColors: getSkyColors(skyTime, sunTimes),
    sunElevation: getSunElevation(skyTime, sunTimes),
  };
};

export const getWidgetTimeline = (
  alarms: Alarm[],
  alarmLabels: AlarmLabels,
  strings: Strings,
  now: Date,
  sunTimes: SunTimes,
): WidgetTimelineEntry[] => {
  const nextAlarm = getNextAlarm(alarms, now);
  const currentEntry = { date: now, props: getWidgetProps(alarms, alarmLabels, strings, now, sunTimes) };
  if (!nextAlarm) {
    return [currentEntry];
  }
  const afterFireDate = new Date(nextAlarm.firesAt.getTime() + MILLISECONDS_PER_MINUTE);
  const remainingAlarms = nextAlarm.weekdays.length === 0 ? alarms.filter((alarm) => alarm.id !== nextAlarm.alarmId) : alarms;
  return [currentEntry, { date: afterFireDate, props: getWidgetProps(remainingAlarms, alarmLabels, strings, afterFireDate, sunTimes) }];
};
