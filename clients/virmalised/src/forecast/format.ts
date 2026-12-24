const LOCALE = 'en-GB';
const UTC_TIME_ZONE = 'UTC';
const NOON_SUFFIX = 'T12:00:00Z';

export const formatTime = (isoTime: string, timeZone?: string): string =>
  new Date(isoTime).toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', ...(timeZone ? { timeZone } : {}) });

export const formatWeekday = (date: string, length: 'short' | 'long'): string =>
  new Date(`${date}${NOON_SUFFIX}`).toLocaleDateString(LOCALE, { weekday: length, timeZone: UTC_TIME_ZONE });

export const formatChance = (chance: number, isEstimate: boolean): string => `${isEstimate ? '~' : ''}${chance}%`;
