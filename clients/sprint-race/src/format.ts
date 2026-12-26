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
