import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildForecast, getDarknessShare, getFirstNightDate } from './forecast.builder.js';
import { getMoon } from '../model/moon.js';
import { parseCloudHours, parseKpForecast, parseOutlook } from '../sources/source-parsers.js';
import { getGeomagneticLatitude, getKpNeeded } from '../model/geomagnetic.js';
import { getSunElevation } from '../model/sun.js';
import { MILLISECONDS_IN_HOUR, NIGHTS_COUNT } from '../constants/virmalised.constants.js';
import type { NoaaKpRow, OpenMeteoResponse } from '../domain/source-responses.js';
import type { CloudHour, KpBlock, SourceData } from '../domain/source-data.js';

const FIXTURES_DIRECTORY = join(process.cwd(), 'src', 'apps', 'virmalised', '__fixtures__');
const TALLINN = { latitude: 59.44, longitude: 24.75 };
const ROVANIEMI = { latitude: 66.5, longitude: 25.73 };
const GENERATED_AT = new Date('2026-12-24T12:00:00Z');
const HOURS_IN_TWO_WEEKS = 14 * 24;

const readText = (fileName: string): string => readFileSync(join(FIXTURES_DIRECTORY, fileName), 'utf8');

const readJson = <Fixture>(fileName: string): Fixture => {
  const fixture: Fixture = JSON.parse(readText(fileName));
  return fixture;
};

const kpBlocks = parseKpForecast(readJson<NoaaKpRow[]>('noaa-kp-forecast-2026-12-24.json'));
const outlookDays = parseOutlook(readText('noaa-27-day-outlook-2026-12-21.txt'));
const cloudHours = parseCloudHours(readJson<OpenMeteoResponse>('open-meteo-tallinn-2026-12-24.json'));

const getFixtureSourceData = (overrides: Partial<SourceData> = {}): SourceData => ({
  generatedAt: GENERATED_AT,
  coordinates: TALLINN,
  spaceWeather: { kpBlocks, outlookDays },
  cloudHours,
  ...overrides,
});

const getFlatCloudHours = (startMs: number, cloudCover: number): CloudHour[] =>
  Array.from({ length: HOURS_IN_TWO_WEEKS }, (_, index) => ({ timeMs: startMs + index * MILLISECONDS_IN_HOUR, cloudCover }));

const getFlatKpBlocks = (startMs: number, kp: number): KpBlock[] =>
  Array.from({ length: HOURS_IN_TWO_WEEKS / 3 }, (_, index) => ({ startMs: startMs + index * 3 * MILLISECONDS_IN_HOUR, kp }));

describe('source parsers', () => {
  it('reads every NOAA Kp block, observed and predicted', () => {
    expect(kpBlocks).toHaveLength(80);
    expect(kpBlocks.at(-1)).toEqual({ startMs: Date.parse('2026-12-27T00:00:00Z'), kp: 2.67 });
  });

  it('reads the 27-day outlook across the year boundary', () => {
    expect(outlookDays.at(0)).toEqual({ date: '2026-12-21', largestKp: 5 });
    expect(outlookDays.find((outlookDay) => outlookDay.date === '2027-01-01')).toEqual({ date: '2027-01-01', largestKp: 3 });
    expect(outlookDays).toHaveLength(27);
  });

  it('reads hourly cloud cover in UTC', () => {
    expect(cloudHours.at(0)?.timeMs).toBe(Date.parse('2026-12-24T00:00:00Z'));
    expect(cloudHours.every((cloudHour) => cloudHour.cloudCover >= 0 && cloudHour.cloudCover <= 100)).toBe(true);
  });
});

describe('model', () => {
  it('needs a stronger storm further south', () => {
    const tallinnKpNeeded = getKpNeeded(getGeomagneticLatitude(TALLINN));
    expect(getGeomagneticLatitude(TALLINN)).toBeCloseTo(57.1, 0);
    expect(tallinnKpNeeded).toBeGreaterThan(3.5);
    expect(tallinnKpNeeded).toBeLessThan(4.5);
    expect(getKpNeeded(getGeomagneticLatitude(ROVANIEMI))).toBeLessThan(1.5);
  });

  it('fades darkness in through twilight', () => {
    expect([-3, -6, -9, -12, -18].map(getDarknessShare)).toEqual([0, 0, 0.5, 1, 1]);
  });

  it('knows the phase of the moon', () => {
    expect(getMoon(Date.parse('2025-01-13T12:00:00Z')).moonIllumination).toBeGreaterThan(0.98);
    expect(getMoon(Date.parse('2025-01-29T12:00:00Z')).moonIllumination).toBeLessThan(0.02);
    expect(getMoon(Date.parse('2025-01-06T12:00:00Z')).moonPhase).toBeCloseTo(0.25, 1);
  });

  it('knows when it is dark enough in Tallinn', () => {
    expect(getSunElevation(Date.parse('2026-12-24T20:00:00Z'), TALLINN)).toBeLessThan(-12);
    expect(getSunElevation(Date.parse('2026-12-24T10:00:00Z'), TALLINN)).toBeGreaterThan(0);
    expect(getSunElevation(Date.parse('2026-06-21T22:00:00Z'), TALLINN)).toBeGreaterThan(-12);
  });
});

describe('buildForecast', () => {
  it('rolls the night over in the early morning', () => {
    expect(getFirstNightDate(new Date('2026-12-25T03:00:00Z'))).toBe('2026-12-24');
    expect(getFirstNightDate(new Date('2026-12-25T07:00:00Z'))).toBe('2026-12-25');
  });

  it('gives seven nights, real forecast first and outlook later', () => {
    const forecast = buildForecast(getFixtureSourceData());
    expect(forecast.nights).toHaveLength(NIGHTS_COUNT);
    expect(forecast.nights.at(0)?.date).toBe('2026-12-24');
    expect(forecast.nights.at(0)?.confidence).toBe('forecast');
    expect(forecast.nights.at(-1)?.confidence).toBe('outlook');
    expect(forecast.nights.every((night) => night.isDark && night.chance >= 0 && night.chance <= 100)).toBe(true);
  });

  it('says no on a fully cloudy night whatever the storm', () => {
    const startMs = Date.parse('2026-12-24T00:00:00Z');
    const forecast = buildForecast(
      getFixtureSourceData({
        spaceWeather: { kpBlocks: getFlatKpBlocks(startMs, 8), outlookDays },
        cloudHours: getFlatCloudHours(startMs, 100),
      }),
    );
    expect(forecast.nights.at(0)?.chance).toBe(0);
    expect(forecast.nights.at(0)?.windowStart).toBeNull();
  });

  it('says yes on a clear night with a strong storm, with a dark window', () => {
    const startMs = Date.parse('2026-12-24T00:00:00Z');
    const forecast = buildForecast(
      getFixtureSourceData({
        spaceWeather: { kpBlocks: getFlatKpBlocks(startMs, 7), outlookDays },
        cloudHours: getFlatCloudHours(startMs, 0),
      }),
    );
    const tonight = forecast.nights.at(0);
    expect(tonight?.chance).toBeGreaterThan(90);
    expect(tonight?.windowStart && getSunElevation(Date.parse(tonight.windowStart), TALLINN)).toBeLessThan(-6);
  });

  it('still gives a small chance in the light nights of June', () => {
    const generatedAt = new Date('2026-06-21T12:00:00Z');
    const startMs = Date.parse('2026-06-21T00:00:00Z');
    const forecast = buildForecast({
      generatedAt,
      coordinates: TALLINN,
      spaceWeather: { kpBlocks: getFlatKpBlocks(startMs, 7), outlookDays: [] },
      cloudHours: getFlatCloudHours(startMs, 0),
    });
    const midsummer = forecast.nights.at(0);
    expect(midsummer?.isDark).toBe(true);
    expect(midsummer?.chance).toBeGreaterThan(0);
    expect(midsummer?.chance).toBeLessThan(35);
  });
});
