import type { ForecastNight } from '../domain/forecast.js';
import type { PushSubscriptionEntry } from '../../../push/domain/push.js';
import { ALERT_TEXTS, type AlertLanguage } from './alert-texts.js';

export type AlertKind = 'tonight' | 'now';

export type NightAlert = {
  kind: AlertKind;
  date: string;
  windowStart: string;
};

export type AlertMessageText = {
  title: string;
  body: string;
};

const LIKELY_CHANCE = 50;
const ALERT_LEAD_MS = 3 * 60 * 60 * 1000;
const DEFAULT_LANGUAGE: AlertLanguage = 'en';
const NORWEGIAN_ALIASES = ['no', 'nn'];
const NORWEGIAN_LANGUAGE: AlertLanguage = 'nb';
const TIME_LOCALE = 'en-GB';
const DEFAULT_TIME_ZONE = 'UTC';

const getIsAlertLanguage = (value: string): value is AlertLanguage => Object.keys(ALERT_TEXTS).includes(value);

export const getAlertLanguage = (locale: string | null): AlertLanguage => {
  const prefix = (locale ?? '').toLowerCase().split(/[-_]/).at(0) ?? '';
  const normalizedPrefix = NORWEGIAN_ALIASES.includes(prefix) ? NORWEGIAN_LANGUAGE : prefix;
  return getIsAlertLanguage(normalizedPrefix) ? normalizedPrefix : DEFAULT_LANGUAGE;
};

export const getNightAlert = (night: ForecastNight | undefined, nowMs: number): NightAlert | undefined => {
  if (!night || night.chance < LIKELY_CHANCE || !night.windowStart || !night.windowEnd) {
    return undefined;
  }
  const windowStartMs = Date.parse(night.windowStart);
  if (nowMs >= Date.parse(night.windowEnd) || windowStartMs - nowMs > ALERT_LEAD_MS) {
    return undefined;
  }
  return { kind: nowMs >= windowStartMs ? 'now' : 'tonight', date: night.date, windowStart: night.windowStart };
};

const getLocalTime = (isoTime: string, timeZone: string | null): string => {
  try {
    return new Date(isoTime).toLocaleTimeString(TIME_LOCALE, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: timeZone ?? DEFAULT_TIME_ZONE });
  } catch {
    return new Date(isoTime).toLocaleTimeString(TIME_LOCALE, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: DEFAULT_TIME_ZONE });
  }
};

export const getAlertMessageText = (alert: NightAlert, subscription: Pick<PushSubscriptionEntry, 'locale' | 'timeZone' | 'latitude'>): AlertMessageText => {
  const texts = ALERT_TEXTS[getAlertLanguage(subscription.locale)];
  const look = (subscription.latitude ?? 0) < 0 ? texts.lookSouth : texts.lookNorth;
  if (alert.kind === 'now') {
    return { title: texts.nowTitle, body: texts.nowBody(look) };
  }
  return { title: texts.tonightTitle, body: texts.tonightBody(getLocalTime(alert.windowStart, subscription.timeZone), look) };
};

export const getAlertDedupeKey = (alert: NightAlert): string => `night:${alert.date}`;
