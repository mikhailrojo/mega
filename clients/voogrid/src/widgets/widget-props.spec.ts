import { describe, expect, it } from 'vitest';
import { getRatioLabel, getWidgetTimeline } from './widget-props';
import { STRINGS_BY_LANGUAGE } from '../i18n/strings';
import type { VoogridSnapshot } from '../api/snapshot';

const HOURS = Array.from({ length: 24 }, (_, hour) => `${String(hour).padStart(2, '0')}:00`);

const SNAPSHOT: VoogridSnapshot = {
  generatedAt: '2026-12-24T10:00:00Z',
  country: 'EE',
  prices: {
    date: '2026-12-24',
    unit: 'EUR_MWH',
    averages: { EE: 108.21, FI: 69.35, LV: 108.21 },
    hourly: {
      EE: HOURS.map((_, hour) => 50 + hour * 4),
      FI: HOURS.map(() => 13),
      LV: HOURS.map((_, hour) => 50 + hour * 4),
      LT: HOURS.map(() => 90),
    },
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
    expect(timeline.at(1)?.date.getHours()).toBe(15);
  });

  it('shows one price per country: the price of the current hour', () => {
    const props = getWidgetTimeline(SNAPSHOT, strings, new Date(2026, 11, 24, 14, 0)).at(0)?.props;
    expect(props?.homeCents).toBe('10,6');
    expect(props?.neighbourCents).toBe('1,3');
    expect(props?.ratioLabel).toBe('×8,2');
    expect(props?.ratioCaption).toBe('дороже');
  });

  it('lists all countries for the hour from the most expensive', () => {
    const props = getWidgetTimeline(SNAPSHOT, strings, new Date(2026, 11, 24, 23, 0)).at(0)?.props;
    expect(props?.zones.map((zone) => zone.code)).toEqual(['EE', 'LV', 'LT', 'FI']);
    expect(props?.zones.at(0)?.share).toBe(1);
    expect(props?.zones.at(-1)?.role).toBe('neighbour');
  });

  it('falls back to daily averages when the prices are for another day', () => {
    const timeline = getWidgetTimeline(SNAPSHOT, strings, new Date(2026, 11, 25, 9, 0));
    expect(timeline).toHaveLength(1);
    expect(timeline.at(0)?.props.homeCents).toBe('10,8');
  });
});

describe('getRatioLabel', () => {
  it('rounds big ratios to whole numbers and keeps one decimal for small ones', () => {
    expect(getRatioLabel(107, 13)).toBe('×8,2');
    expect(getRatioLabel(112, 9)).toBe('×12');
    expect(getRatioLabel(50, 0)).toBe('-');
  });
});
