import { describe, expect, it } from 'vitest';
import { getDigestStats } from './digest-stats.js';
import { getDigestText } from './digest-format.js';
import { getDigestWindow } from './digest-window.js';

const EVENTS = [
  { appId: 'gridvoog', deviceUuid: 'a', type: 'app_open', country: 'EE' },
  { appId: 'gridvoog', deviceUuid: 'a', type: 'app_open', country: 'EE' },
  { appId: 'gridvoog', deviceUuid: 'a', type: 'tab_opened', country: 'EE' },
  { appId: 'gridvoog', deviceUuid: 'b', type: 'app_open', country: 'FI' },
  { appId: 'gridvoog', deviceUuid: 'b', type: 'country_changed', country: 'FI' },
  { appId: 'arka', deviceUuid: 'c', type: 'app_open', country: null },
];

const NEW_DEVICES = [
  { appId: 'gridvoog', country: 'FI' },
  { appId: 'arka', country: null },
];

describe('getDigestStats', () => {
  const [arka, gridvoog] = getDigestStats(EVENTS, NEW_DEVICES);

  it('groups by app in a stable order', () => {
    expect([arka?.appId, gridvoog?.appId]).toEqual(['arka', 'gridvoog']);
  });

  it('counts new and active devices with their countries', () => {
    expect(gridvoog?.newDevices).toBe(1);
    expect(gridvoog?.newDevicesByCountry).toEqual([{ value: 'FI', count: 1 }]);
    expect(gridvoog?.activeDevices).toBe(2);
    expect(gridvoog?.activeDevicesByCountry).toEqual([
      { value: 'EE', count: 1 },
      { value: 'FI', count: 1 },
    ]);
    expect(arka?.activeDevicesByCountry).toEqual([{ value: '??', count: 1 }]);
  });

  it('counts opens separately from other events', () => {
    expect(gridvoog?.opens).toBe(3);
    expect(gridvoog?.eventTypes).toEqual([
      { value: 'country_changed', count: 1 },
      { value: 'tab_opened', count: 1 },
    ]);
  });

  it('includes apps that only got new devices', () => {
    expect(getDigestStats([], [{ appId: 'speed-alert', country: 'EE' }]).at(0)?.newDevices).toBe(1);
  });
});

describe('getDigestText', () => {
  it('renders one block per app', () => {
    const text = getDigestText('Итог дня · 23 дек.', getDigestStats(EVENTS, NEW_DEVICES));
    expect(text).toContain('Итог дня · 23 дек.');
    expect(text).toContain(
      'gridvoog\n  новые устройства: 1 (FI 1)\n  активные устройства: 2 (EE 1, FI 1)\n  открытия: 3\n  события: country_changed 1, tab_opened 1',
    );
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
