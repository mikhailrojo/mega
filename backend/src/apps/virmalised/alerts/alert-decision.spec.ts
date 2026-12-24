import { describe, expect, it } from 'vitest';
import type { ForecastNight } from '../domain/forecast.js';
import { getAlertDedupeKey, getAlertLanguage, getAlertMessageText, getNightAlert } from './alert-decision.js';

const getNight = (overrides: Partial<ForecastNight> = {}): ForecastNight => ({
  date: '2026-12-24',
  chance: 72,
  confidence: 'forecast',
  isDark: true,
  windowStart: '2026-12-24T20:00:00.000Z',
  windowEnd: '2026-12-24T23:00:00.000Z',
  moonPhase: 0.5,
  moonIllumination: 1,
  ...overrides,
});

const TALLINN = { locale: 'et-EE', timeZone: 'Europe/Tallinn', latitude: 59.44 };

describe('getNightAlert', () => {
  it('warns up to three hours before the window opens', () => {
    expect(getNightAlert(getNight(), Date.parse('2026-12-24T17:30:00Z'))).toEqual({
      kind: 'tonight',
      date: '2026-12-24',
      windowStart: '2026-12-24T20:00:00.000Z',
    });
    expect(getNightAlert(getNight(), Date.parse('2026-12-24T16:30:00Z'))).toBeUndefined();
  });

  it('says it is happening once the window is open and stays quiet after it', () => {
    expect(getNightAlert(getNight(), Date.parse('2026-12-24T21:00:00Z'))?.kind).toBe('now');
    expect(getNightAlert(getNight(), Date.parse('2026-12-24T23:30:00Z'))).toBeUndefined();
  });

  it('never pushes for a low chance or a night without a window', () => {
    expect(getNightAlert(getNight({ chance: 40 }), Date.parse('2026-12-24T19:00:00Z'))).toBeUndefined();
    expect(getNightAlert(getNight({ windowStart: null, windowEnd: null }), Date.parse('2026-12-24T19:00:00Z'))).toBeUndefined();
    expect(getNightAlert(undefined, Date.parse('2026-12-24T19:00:00Z'))).toBeUndefined();
  });

  it('uses one dedupe key per night so tonight and now never both arrive', () => {
    const tonight = getNightAlert(getNight(), Date.parse('2026-12-24T18:00:00Z'));
    const now = getNightAlert(getNight(), Date.parse('2026-12-24T21:00:00Z'));
    expect(tonight && now && getAlertDedupeKey(tonight) === getAlertDedupeKey(now)).toBe(true);
  });
});

describe('getAlertMessageText', () => {
  it('writes in the subscriber language and local time', () => {
    const alert = getNightAlert(getNight(), Date.parse('2026-12-24T18:00:00Z'));
    expect(alert && getAlertMessageText(alert, TALLINN)).toEqual({ title: 'Virmalised täna öösel', body: 'Pärast 22:00. Vaata põhja.' });
  });

  it('tells southern subscribers to look south and falls back to English', () => {
    const alert = getNightAlert(getNight(), Date.parse('2026-12-24T21:00:00Z'));
    expect(alert && getAlertMessageText(alert, { locale: 'ja-JP', timeZone: 'Pacific/Auckland', latitude: -45.9 })).toEqual({
      title: 'It’s happening',
      body: 'Go outside now. Look south.',
    });
  });

  it('maps Norwegian locales to Bokmål', () => {
    expect(getAlertLanguage('no-NO')).toBe('nb');
    expect(getAlertLanguage(null)).toBe('en');
  });
});
