import { describe, expect, it } from 'vitest';
import { getDigestStats } from './digest-stats.js';
import { getDigestText } from './digest-format.js';
import { getDigestWindow } from './digest-window.js';

const EVENTS = [
  { appId: 'voogrid', deviceUuid: 'a', type: 'app_open', country: 'EE', platform: 'ios', appVersion: '1.0.0' },
  { appId: 'voogrid', deviceUuid: 'a', type: 'app_open', country: 'EE', platform: 'ios', appVersion: '1.0.0' },
  { appId: 'voogrid', deviceUuid: 'a', type: 'tab_opened', country: 'EE', platform: 'ios', appVersion: '1.0.0' },
  { appId: 'voogrid', deviceUuid: 'b', type: 'app_open', country: 'FI', platform: 'android', appVersion: '1.0.1' },
  { appId: 'voogrid', deviceUuid: 'b', type: 'country_changed', country: 'FI', platform: 'android', appVersion: '1.0.1' },
  { appId: 'arka', deviceUuid: 'c', type: 'app_open', country: null, platform: null, appVersion: null },
];

const NEW_DEVICES = [
  { appId: 'voogrid', country: 'FI', platform: 'android' },
  { appId: 'arka', country: null, platform: null },
];

describe('getDigestStats', () => {
  const [voogrid, arka] = getDigestStats(EVENTS, NEW_DEVICES);

  it('puts the app with more active devices first', () => {
    expect([voogrid?.appId, arka?.appId]).toEqual(['voogrid', 'arka']);
  });

  it('counts new and active devices with their countries and platforms', () => {
    expect(voogrid?.newDevices).toBe(1);
    expect(voogrid?.newDevicesByCountry).toEqual([{ value: 'FI', count: 1 }]);
    expect(voogrid?.newDevicesByPlatform).toEqual([{ value: 'Android', count: 1 }]);
    expect(voogrid?.activeDevices).toBe(2);
    expect(voogrid?.activeDevicesByCountry).toEqual([
      { value: 'EE', count: 1 },
      { value: 'FI', count: 1 },
    ]);
    expect(voogrid?.activeDevicesByPlatform).toEqual([
      { value: 'Android', count: 1 },
      { value: 'iOS', count: 1 },
    ]);
    expect(arka?.activeDevicesByCountry).toEqual([{ value: '??', count: 1 }]);
    expect(arka?.activeDevicesByPlatform).toEqual([{ value: '??', count: 1 }]);
  });

  it('counts app versions of active devices', () => {
    expect(voogrid?.activeDevicesByAppVersion).toEqual([
      { value: '1.0.0', count: 1 },
      { value: '1.0.1', count: 1 },
    ]);
  });

  it('counts opens separately from other events', () => {
    expect(voogrid?.opens).toBe(3);
    expect(voogrid?.eventTypes).toEqual([
      { value: 'country_changed', count: 1 },
      { value: 'tab_opened', count: 1 },
    ]);
  });

  it('includes apps that only got new devices', () => {
    expect(getDigestStats([], [{ appId: 'speed-alert', country: 'EE', platform: 'ios' }]).at(0)?.newDevices).toBe(1);
  });
});

describe('getDigestText', () => {
  it('renders totals and one block per app', () => {
    const text = getDigestText('Итог дня · 23 дек.', getDigestStats(EVENTS, NEW_DEVICES));
    expect(text).toContain('Итог дня · 23 дек.\nВсего: 3 активных, 2 новых');
    expect(text).toContain(
      [
        '▍VOOGRID',
        'Активные: 2 · Android 1, iOS 1 · EE 1, FI 1',
        'Новые: 1 · Android 1 · FI 1',
        'Открытия: 3 · 1.5 на устройство',
        'Версии: 1.0.0 1, 1.0.1 1',
        'События: country_changed 1 · tab_opened 1',
      ].join('\n'),
    );
  });

  it('shows Oma Auto by name with payments counted per device on their own line', () => {
    const event = { appId: 'soidupaevik', deviceUuid: 'a', country: 'FI', platform: 'ios', appVersion: '1.0.0' };
    const events = [
      { ...event, type: 'paywall_shown' },
      { ...event, type: 'paywall_shown' },
      { ...event, deviceUuid: 'b', type: 'paywall_shown' },
      { ...event, type: 'purchase_started' },
      { ...event, type: 'purchase_done' },
      { ...event, type: 'trip_saved' },
    ];
    const text = getDigestText('Итог дня', getDigestStats(events, []));
    expect(text).toContain('▍OMA AUTO');
    expect(text).toContain('Оплаты: видели тарифы 2 · начали покупку 1 · купили 1\nСобытия: trip_saved 1');
  });

  it('says when there was no activity', () => {
    expect(getDigestText('Итог дня', [])).toBe('Итог дня\n\nАктивности не было');
  });
});

describe('getDigestWindow', () => {
  const MONDAY_MORNING = new Date('2026-12-28T07:00:00Z');

  it('covers the previous Tallinn calendar day', () => {
    const digestWindow = getDigestWindow('daily', MONDAY_MORNING);
    expect(digestWindow.start.toISOString()).toBe('2026-12-26T22:00:00.000Z');
    expect(digestWindow.end.toISOString()).toBe('2026-12-27T22:00:00.000Z');
    expect(digestWindow.key).toBe('daily:2026-12-27');
  });

  it('covers the previous Monday to Sunday week', () => {
    const digestWindow = getDigestWindow('weekly', MONDAY_MORNING);
    expect(digestWindow.start.toISOString()).toBe('2026-12-20T22:00:00.000Z');
    expect(digestWindow.end.toISOString()).toBe('2026-12-27T22:00:00.000Z');
    expect(digestWindow.key).toBe('weekly:2026-12-21');
  });

  it('covers the previous calendar month', () => {
    const digestWindow = getDigestWindow('monthly', new Date('2027-01-01T07:00:00Z'));
    expect(digestWindow.start.toISOString()).toBe('2026-11-30T22:00:00.000Z');
    expect(digestWindow.end.toISOString()).toBe('2026-12-31T22:00:00.000Z');
    expect(digestWindow.key).toBe('monthly:2026-12-01');
  });

  it('handles the daylight saving switch in autumn', () => {
    const digestWindow = getDigestWindow('daily', new Date('2026-10-26T07:00:00Z'));
    expect(digestWindow.start.toISOString()).toBe('2026-10-24T21:00:00.000Z');
    expect(digestWindow.end.toISOString()).toBe('2026-10-25T22:00:00.000Z');
  });

  it('handles the daylight saving switch in spring', () => {
    const digestWindow = getDigestWindow('daily', new Date('2026-03-30T06:00:00Z'));
    expect(digestWindow.start.toISOString()).toBe('2026-03-28T22:00:00.000Z');
    expect(digestWindow.end.toISOString()).toBe('2026-03-29T21:00:00.000Z');
  });
});
