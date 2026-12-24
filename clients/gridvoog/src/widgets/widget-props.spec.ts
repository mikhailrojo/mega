import { describe, expect, it } from 'vitest';
import { getWidgetTimeline } from './widget-props';
import { STRINGS_BY_LANGUAGE } from '../i18n/strings';
import type { GridvoogSnapshot } from '../api/snapshot';

const HOURS = Array.from({ length: 24 }, (_, hour) => `${String(hour).padStart(2, '0')}:00`);

const SNAPSHOT: GridvoogSnapshot = {
  generatedAt: '2026-12-24T10:00:00Z',
  country: 'EE',
  prices: {
    date: '2026-12-24',
    unit: 'EUR_MWH',
    averages: { EE: 108.21, FI: 69.35, PL: 99.86 },
    hourly: { EE: HOURS.map((_, hour) => 50 + hour * 4), FI: HOURS.map(() => 60) },
    hours: HOURS,
    comparison: { zone: 'FI', percent: 56 },
    maxGap: null,
  },
  system: { timestamp: '', consumptionMw: 1034, productionMw: 593, renewableMw: 62, netImportMw: 441 },
  flows: { timestamp: '', borders: [] },
  balance: { inflows: [], outflows: [] },
  socket: { ownPercent: 51, ownRenewablePercent: 6, importPercent: 43 },
  last24h: { averageImportPercent: 39 },
  sources: [],
};

describe('getWidgetTimeline', () => {
  const strings = STRINGS_BY_LANGUAGE.ru;

  it('schedules one entry per remaining hour of the day, starting now', () => {
    const now = new Date(2026, 11, 24, 14, 37);
    const timeline = getWidgetTimeline(SNAPSHOT, strings, now);
    expect(timeline).toHaveLength(10);
    expect(timeline.at(0)?.date).toBe(now);
    expect(timeline.at(0)?.props.hourLabel).toBe('14:00');
    expect(timeline.at(1)?.date.getHours()).toBe(15);
    expect(timeline.at(-1)?.props.currentHourIndex).toBe(23);
  });

  it('formats the comparison and prices for the widget', () => {
    const props = getWidgetTimeline(SNAPSHOT, strings, new Date(2026, 11, 24, 14, 0)).at(0)?.props;
    expect(props?.percentLabel).toBe('+56%');
    expect(props?.caption).toBe('дороже Финляндии');
    expect(props?.homeCents).toBe('10,8');
    expect(props?.hourHomeCents).toBe('10,6');
    expect(props?.zones.map((zone) => zone.code)).toEqual(['EE', 'PL', 'FI']);
    expect(props?.zones.at(0)?.role).toBe('home');
  });

  it('keeps hourly shares between 0 and 1', () => {
    const props = getWidgetTimeline(SNAPSHOT, strings, new Date(2026, 11, 24, 0, 5)).at(0)?.props;
    expect(Math.max(...(props?.hourly ?? []))).toBe(1);
    expect(Math.min(...(props?.hourly ?? []))).toBeGreaterThan(0);
  });

  it('shows only daily numbers when the prices are for another day', () => {
    const timeline = getWidgetTimeline(SNAPSHOT, strings, new Date(2026, 11, 25, 9, 0));
    expect(timeline).toHaveLength(1);
    expect(timeline.at(0)?.props.hourLabel).toBe('');
  });
});
