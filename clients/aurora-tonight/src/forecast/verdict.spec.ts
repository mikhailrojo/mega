import { describe, expect, it } from 'vitest';
import type { ForecastNight } from '../api/forecast';
import { getChanceLevel, getPeakIndex, getVerdict, type VerdictOptions } from './verdict';
import { formatChance, formatWeekday } from './format';
import { EN } from '../i18n/locales/en';
import { RU } from '../i18n/locales/ru';
import { getDeviceLanguageCode } from '../i18n/languages';

const TALLINN_OPTIONS: VerdictOptions = { strings: EN, locale: 'en-GB', isSouthern: false, timeZone: 'Europe/Tallinn' };
const WEEK_DATES = ['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30'];

const getNight = (date: string, chance: number, overrides: Partial<ForecastNight> = {}): ForecastNight => ({
  date,
  chance,
  confidence: 'forecast',
  isDark: true,
  windowStart: null,
  windowEnd: null,
  moonPhase: 0.5,
  moonIllumination: 1,
  ...overrides,
});

const getWeek = (chances: number[]): ForecastNight[] => WEEK_DATES.map((date, index) => getNight(date, chances.at(index) ?? 0));

describe('getVerdict', () => {
  it('says yes with the local start time when tonight is likely', () => {
    const nights = [getNight('2026-12-24', 72, { windowStart: '2026-12-24T20:00:00.000Z' }), ...getWeek([3, 3, 3, 3, 3, 3, 3]).slice(1)];
    expect(getVerdict(nights, TALLINN_OPTIONS)).toEqual({
      kind: 'yes',
      title: 'Yes, tonight.',
      subtitle: 'After 22:00. Look north.',
      peakIndex: 0,
    });
  });

  it('tells southern users to look south', () => {
    expect(getVerdict(getWeek([80, 3, 3, 3, 3, 3, 3]), { ...TALLINN_OPTIONS, isSouthern: true }).subtitle).toBe('Look south.');
  });

  it('says maybe when tonight is the best of a middling week', () => {
    expect(getVerdict(getWeek([30, 20, 10, 8, 12, 6, 5]), TALLINN_OPTIONS).kind).toBe('maybe');
  });

  it('counts the nights to a better one later in the week', () => {
    const nights = getWeek([6, 10, 25, 64, 30, 8, 5]).map((night, index) =>
      index === 3 ? { ...night, windowStart: '2026-12-27T19:00:00.000Z' } : night,
    );
    expect(getVerdict(nights, TALLINN_OPTIONS)).toEqual({
      kind: 'later',
      title: 'In 3 nights.',
      subtitle: 'Sunday after 21:00 · 64%',
      peakIndex: 3,
    });
  });

  it('prefers a strong night later over a weak maybe tonight', () => {
    expect(getVerdict(getWeek([22, 70, 3, 3, 3, 3, 3]), TALLINN_OPTIONS).title).toBe('Tomorrow night.');
  });

  it('says not this week when every night is quiet', () => {
    expect(getVerdict(getWeek([3, 5, 2, 4, 6, 3, 8]), TALLINN_OPTIONS).kind).toBe('quiet');
    expect(getVerdict([], TALLINN_OPTIONS).kind).toBe('quiet');
  });

  it('says alerts are on for a quiet week when notifications are allowed', () => {
    expect(getVerdict(getWeek([3, 5, 2, 4, 6, 3, 8]), TALLINN_OPTIONS).subtitle).toBe('The sky is quiet. We’re watching.');
    expect(getVerdict(getWeek([3, 5, 2, 4, 6, 3, 8]), { ...TALLINN_OPTIONS, areAlertsOn: true }).subtitle).toBe('The sky is quiet. Alerts are on.');
  });

  it('speaks Russian with the right plural', () => {
    const verdict = getVerdict(getWeek([3, 3, 3, 3, 3, 60, 3]), { ...TALLINN_OPTIONS, strings: RU, locale: 'ru-RU' });
    expect(verdict.title).toBe('Через 5 ночей.');
    expect(verdict.subtitle).toBe('Вторник · 60%');
  });
});

describe('helpers', () => {
  it('splits chances into three levels', () => {
    expect([10, 20, 49, 50].map(getChanceLevel)).toEqual(['quiet', 'maybe', 'maybe', 'likely']);
  });

  it('finds the best night only when it is worth it', () => {
    expect(getPeakIndex(getWeek([6, 10, 25, 64, 30, 8, 5]))).toBe(3);
    expect(getPeakIndex(getWeek([3, 5, 2, 4, 6, 3, 8]))).toBeNull();
  });

  it('marks outlook nights as estimates', () => {
    expect(formatChance(12, true)).toBe('~12%');
    expect(formatChance(12, false)).toBe('12%');
  });

  it('names the weekday in the chosen language', () => {
    expect(formatWeekday('2026-12-24', 'short', 'en-GB')).toBe('Thu');
    expect(formatWeekday('2026-12-24', 'long', 'ru-RU')).toBe('Четверг');
  });

  it('picks the app language from the device locale', () => {
    expect(getDeviceLanguageCode('et-EE')).toBe('et');
    expect(getDeviceLanguageCode('no-NO')).toBe('nb');
    expect(getDeviceLanguageCode('ja-JP')).toBe('en');
  });
});
