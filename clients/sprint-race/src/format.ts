import { LOCALE_TAGS } from './i18n/language';
import type { Language } from './i18n/language';
import type { Strings } from './i18n/strings';

export const formatSpeed = (speed: number, strings: Strings): string => speed.toFixed(1).replace('.', strings.decimalSeparator);

export const formatSeconds = (seconds: number, strings: Strings): string => seconds.toFixed(1).replace('.', strings.decimalSeparator) + ' ' + strings.secondsUnit;

export const getDateLabel = (timestamp: number, language: Language, strings: Strings): string => {
  const date = new Date(timestamp);
  const localeTag = LOCALE_TAGS[language];
  const time = date.toLocaleTimeString(localeTag, { hour: '2-digit', minute: '2-digit' });
  const isToday = date.toDateString() === new Date().toDateString();
  const day = isToday ? strings.today : date.toLocaleDateString(localeTag, { day: 'numeric', month: 'long' });
  return day + ', ' + time;
};

const DAY_MS = 86400000;

export const getDayLabel = (timestamp: number, language: Language, strings: Strings): string => {
  const date = new Date(timestamp).toDateString();
  if (date === new Date().toDateString()) {
    return strings.today;
  }
  if (date === new Date(Date.now() - DAY_MS).toDateString()) {
    return strings.yesterday;
  }
  return new Date(timestamp).toLocaleDateString(LOCALE_TAGS[language], { day: 'numeric', month: 'long' });
};

export const getTimeLabel = (timestamp: number, language: Language): string =>
  new Date(timestamp).toLocaleTimeString(LOCALE_TAGS[language], { hour: '2-digit', minute: '2-digit' });
