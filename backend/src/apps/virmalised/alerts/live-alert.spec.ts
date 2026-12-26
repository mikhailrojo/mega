import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { AuroraStation } from '../domain/source-data.js';
import type { FmiActivityResponse } from '../domain/source-responses.js';
import { parseAuroraStations } from '../sources/source-parsers.js';
import { getLiveAlert, getLiveAlertDedupeKey, getLiveAlertMessageText, getNearestStation } from './live-alert.js';

const FIXTURES_DIRECTORY = join(process.cwd(), 'src', 'apps', 'virmalised', '__fixtures__');
const TALLINN = { latitude: 59.44, longitude: 24.75 };
const TARTU_CITY = { latitude: 58.38, longitude: 26.72 };
const OSLO = { latitude: 59.91, longitude: 10.75 };
const TALLINN_NIGHT_MS = Date.parse('2026-12-26T21:00:00Z');
const TALLINN_NOON_MS = Date.parse('2026-12-26T10:00:00Z');

const getStation = (overrides: Partial<AuroraStation> = {}): AuroraStation => ({
  name: 'Tartu',
  latitude: 58.26,
  longitude: 26.46,
  measuredAtMs: TALLINN_NIGHT_MS - 5 * 60 * 1000,
  isActive: true,
  ...overrides,
});

const NURMIJARVI = getStation({ name: 'Nurmijärvi', latitude: 60.5, longitude: 24.65, isActive: false });

describe('parseAuroraStations', () => {
  it('reads every FMI station with its time and whether activity passed the station limit', () => {
    const response: FmiActivityResponse = JSON.parse(readFileSync(join(FIXTURES_DIRECTORY, 'fmi-r-index-2026-12-26.json'), 'utf8'));
    const stations = parseAuroraStations(response);
    expect(stations).toHaveLength(11);
    expect(stations.find((station) => station.name === 'Tartu')).toEqual({
      name: 'Tartu',
      latitude: 58.26,
      longitude: 26.46,
      measuredAtMs: Date.parse('2026-12-26T10:50:00Z'),
      isActive: false,
    });
  });

  it('treats a missing reading as no activity and a reading at the lower limit as activity', () => {
    const row = { Time: '2026-12-26 21:00:00+00:00', 'Geographic latitude': 58.26, 'Geographic longitude': 26.46, 'Limit value lower': 55, Station: 'Tartu' };
    expect(parseAuroraStations({ data: { TAR: { ...row, 'R-index': null } } }).at(0)?.isActive).toBe(false);
    expect(parseAuroraStations({ data: { TAR: { ...row, 'R-index': 55 } } }).at(0)?.isActive).toBe(true);
  });
});

describe('getNearestStation', () => {
  it('picks the closest station and ignores places with no station nearby', () => {
    expect(getNearestStation([getStation(), NURMIJARVI], TARTU_CITY)?.name).toBe('Tartu');
    expect(getNearestStation([getStation(), NURMIJARVI], TALLINN)?.name).toBe('Nurmijärvi');
    expect(getNearestStation([getStation(), NURMIJARVI], OSLO)).toBeUndefined();
  });
});

describe('getLiveAlert', () => {
  it('alerts when the nearest station is active, the sky is clear and it is dark', () => {
    expect(getLiveAlert([getStation()], { coordinates: TARTU_CITY, cloudCover: 20, nowMs: TALLINN_NIGHT_MS })).toEqual({
      date: '2026-12-26',
      stationName: 'Tartu',
    });
  });

  it('follows only the nearest station, even when a farther one is active', () => {
    expect(getLiveAlert([getStation(), NURMIJARVI], { coordinates: TALLINN, cloudCover: 20, nowMs: TALLINN_NIGHT_MS })).toBeUndefined();
  });

  it('stays quiet under clouds, with unknown clouds, in daylight or on a stale reading', () => {
    const stations = [getStation()];
    expect(getLiveAlert(stations, { coordinates: TARTU_CITY, cloudCover: 80, nowMs: TALLINN_NIGHT_MS })).toBeUndefined();
    expect(getLiveAlert(stations, { coordinates: TARTU_CITY, cloudCover: undefined, nowMs: TALLINN_NIGHT_MS })).toBeUndefined();
    expect(getLiveAlert([getStation({ measuredAtMs: TALLINN_NOON_MS })], { coordinates: TARTU_CITY, cloudCover: 0, nowMs: TALLINN_NOON_MS })).toBeUndefined();
    expect(getLiveAlert(stations, { coordinates: TARTU_CITY, cloudCover: 0, nowMs: TALLINN_NIGHT_MS + 60 * 60 * 1000 })).toBeUndefined();
  });

  it('keeps one live alert per night after midnight too', () => {
    const afterMidnightMs = Date.parse('2026-12-27T01:00:00Z');
    const alert = getLiveAlert([getStation({ measuredAtMs: afterMidnightMs })], { coordinates: TARTU_CITY, cloudCover: 0, nowMs: afterMidnightMs });
    expect(alert && getLiveAlertDedupeKey(alert)).toBe('live:2026-12-26');
  });
});

describe('getLiveAlertMessageText', () => {
  it('names the station in the subscriber language', () => {
    const alert = { date: '2026-12-26', stationName: 'Tartu' };
    expect(getLiveAlertMessageText(alert, { locale: 'et-EE' })).toEqual({
      title: 'Virmalised just praegu tuvastatud',
      body: 'Tartu jaam näeb neid ja sinu kohal on selge taevas. Vaata põhja.',
    });
    expect(getLiveAlertMessageText(alert, { locale: null }).body).toBe('The Tartu station sees it and your sky is clear. Look north.');
  });
});
