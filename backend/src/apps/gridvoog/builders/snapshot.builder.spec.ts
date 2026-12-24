import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildSnapshot } from './snapshot.builder.js';
import { getNormalizedPercents } from './percent.js';
import { getBorderFlows, getSocket } from './grid.js';
import { parseEleringPrices, parseNordPoolPrices } from '../sources/source-parsers.js';
import { getTallinnDay } from '../utils/tallinn-time.js';
import { NORD_POOL_ZONES } from '../constants/gridvoog.constants.js';
import type {
  EleringCrossBorderResponse,
  EleringPriceResponse,
  EleringSystemResponse,
  NordPoolResponse,
} from '../domain/source-responses.js';
import type { SourceData } from '../domain/source-data.js';

const FIXTURES_DIRECTORY = join(process.cwd(), 'src', 'apps', 'gridvoog', '__fixtures__');

const readFixture = <Fixture>(fileName: string): Fixture => {
  const fixture: Fixture = JSON.parse(readFileSync(join(FIXTURES_DIRECTORY, fileName), 'utf8'));
  return fixture;
};

const getFixtureSourceData = (withNordPool: boolean): SourceData => {
  const generatedAt = new Date('2026-12-24T10:55:00Z');
  const systemLatest = readFixture<EleringSystemResponse>('elering-system-latest.json').data.at(0);
  const crossBorderLatest = readFixture<EleringCrossBorderResponse>('elering-cross-border-latest.json').data.at(0);
  if (!systemLatest || !crossBorderLatest) {
    throw new Error('fixture is empty');
  }
  const nordPoolPrices = withNordPool
    ? parseNordPoolPrices(
        [readFixture<NordPoolResponse>('nord-pool-2026-12-23.json'), readFixture<NordPoolResponse>('nord-pool-2026-12-24.json')],
        NORD_POOL_ZONES,
      )
    : {};
  return {
    generatedAt,
    day: getTallinnDay(generatedAt),
    prices: { ...parseEleringPrices(readFixture<EleringPriceResponse>('elering-prices.json')), ...nordPoolPrices },
    systemLatest,
    systemHistory: readFixture<EleringSystemResponse>('elering-system-24h.json').data,
    crossBorderLatest,
    sources: ['Elering'],
  };
};

describe('buildSnapshot on real data from 24.12.2026', () => {
  const snapshot = buildSnapshot(getFixtureSourceData(true));

  it('averages a full Tallinn day of 15-minute prices into 24 hours', () => {
    expect(snapshot.prices.date).toBe('2026-12-24');
    expect(snapshot.prices.hours).toHaveLength(24);
    expect(snapshot.prices.hours.at(0)).toBe('00:00');
    expect(snapshot.prices.hourly.EE).toHaveLength(24);
  });

  it('compares Estonia with Finland', () => {
    expect(snapshot.prices.comparison?.zone).toBe('FI');
    expect(snapshot.prices.comparison?.percent).toBeGreaterThan(40);
    expect(snapshot.prices.maxGap?.ratio).toBeGreaterThan(1.5);
  });

  it('includes neighbours from Nord Pool when available', () => {
    expect(Object.keys(snapshot.prices.averages).sort()).toEqual(['EE', 'FI', 'LT', 'LV', 'PL', 'SE3', 'SE4']);
  });

  it('reads negative cross-border values as import into Estonia', () => {
    const finland = snapshot.flows.borders.find((border) => border.country === 'FI');
    const latvia = snapshot.flows.borders.find((border) => border.country === 'LV');
    expect(finland?.direction).toBe('import');
    expect(finland?.links.map((link) => link.name)).toEqual(['Estlink 1', 'Estlink 2']);
    expect(latvia?.direction).toBe('export');
  });

  it('keeps own production and imports on the inflow side, demand and exports on the outflow side', () => {
    expect(snapshot.balance.inflows.map((entry) => entry.key)).toEqual(['ownProduction', 'import']);
    expect(snapshot.balance.outflows.map((entry) => entry.key)).toEqual(['demand', 'export']);
  });

  it('makes the socket shares add up to 100', () => {
    const { ownPercent, ownRenewablePercent, importPercent } = snapshot.socket;
    expect(ownPercent + ownRenewablePercent + importPercent).toBe(100);
  });

  it('computes the 24 hour import share', () => {
    expect(snapshot.last24h.averageImportPercent).toBeGreaterThan(0);
    expect(snapshot.last24h.averageImportPercent).toBeLessThan(100);
  });

  it('works without Nord Pool', () => {
    const eleringOnly = buildSnapshot(getFixtureSourceData(false));
    expect(Object.keys(eleringOnly.prices.averages).sort()).toEqual(['EE', 'FI', 'LT', 'LV']);
  });
});

describe('getNormalizedPercents', () => {
  it('always adds up to 100', () => {
    expect(getNormalizedPercents([1, 1, 1])).toEqual([34, 33, 33]);
    expect(getNormalizedPercents([475, 82, 406]).reduce((sum, percent) => sum + percent, 0)).toBe(100);
  });

  it('returns zeros for empty input', () => {
    expect(getNormalizedPercents([0, 0])).toEqual([0, 0]);
  });
});

describe('grid edge cases', () => {
  it('skips borders without data', () => {
    expect(
      getBorderFlows({ timestamp: 0, finland: null, latvia: 120, estlink_1: null, estlink_2: null }).map(
        (border) => border.country,
      ),
    ).toEqual(['LV']);
  });

  it('has no import share when Estonia exports overall', () => {
    expect(
      getSocket({ timestamp: 0, production: 1200, consumption: 900, system_balance: 300, production_renewable: 400 })
        .importPercent,
    ).toBe(0);
  });
});
