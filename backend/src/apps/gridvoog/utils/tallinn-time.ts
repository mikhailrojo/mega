import { GRIDVOOG_TIME_ZONE, MILLISECONDS_IN_HOUR } from '../constants/gridvoog.constants.js';
import type { TallinnDay } from '../domain/tallinn-day.js';

const DATE_LOCALE = 'en-CA';
const OFFSET_PREFIX = 'GMT';
const UTC_OFFSET = '+00:00';
const DAY_IN_MILLISECONDS = 24 * MILLISECONDS_IN_HOUR;

const dateFormatter = new Intl.DateTimeFormat(DATE_LOCALE, {
  timeZone: GRIDVOOG_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const offsetFormatter = new Intl.DateTimeFormat(DATE_LOCALE, {
  timeZone: GRIDVOOG_TIME_ZONE,
  timeZoneName: 'longOffset',
});

const hourFormatter = new Intl.DateTimeFormat(DATE_LOCALE, {
  timeZone: GRIDVOOG_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export const getTallinnDate = (moment: Date): string => dateFormatter.format(moment);

const getTallinnOffset = (moment: Date): string => {
  const zoneName = offsetFormatter
    .formatToParts(moment)
    .find((part) => part.type === 'timeZoneName')?.value;
  const offset = zoneName?.replace(OFFSET_PREFIX, '') ?? '';
  return offset === '' ? UTC_OFFSET : offset;
};

const getTallinnMidnightMs = (date: string): number => {
  const roughMidnight = new Date(`${date}T00:00:00Z`);
  return Date.parse(`${date}T00:00:00${getTallinnOffset(roughMidnight)}`);
};

export const getNextDate = (date: string): string =>
  new Date(Date.parse(`${date}T12:00:00Z`) + DAY_IN_MILLISECONDS).toISOString().slice(0, 10);

export const getPreviousDate = (date: string): string =>
  new Date(Date.parse(`${date}T12:00:00Z`) - DAY_IN_MILLISECONDS).toISOString().slice(0, 10);

export const getTallinnDay = (moment: Date): TallinnDay => {
  const date = getTallinnDate(moment);
  return {
    date,
    startMs: getTallinnMidnightMs(date),
    endMs: getTallinnMidnightMs(getNextDate(date)),
  };
};

export const getTallinnClock = (timestampMs: number): string => hourFormatter.format(new Date(timestampMs));
