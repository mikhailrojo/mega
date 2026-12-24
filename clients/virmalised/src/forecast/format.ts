const UTC_TIME_ZONE = 'UTC';
const NOON_SUFFIX = 'T12:00:00Z';

export const formatTime = (isoTime: string, locale: string, timeZone?: string): string =>
  new Date(isoTime).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', ...(timeZone ? { timeZone } : {}) });

const capitalize = (text: string): string => `${text.charAt(0).toLocaleUpperCase()}${text.slice(1)}`;

export const formatWeekday = (date: string, length: 'short' | 'long', locale: string): string =>
  capitalize(new Date(`${date}${NOON_SUFFIX}`).toLocaleDateString(locale, { weekday: length, timeZone: UTC_TIME_ZONE }).replace('.', ''));

export const formatChance = (chance: number, isEstimate: boolean): string => `${isEstimate ? '~' : ''}${chance}%`;
