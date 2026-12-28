import { describe, expect, it } from 'vitest';

import { EMPTY_PROFILE } from '../storage/profile-defaults';
import type { Trip } from '../trips/trip';
import { getCsvText, getReportCsv } from './report-csv';

const TRIP: Trip = {
  id: 1,
  startedAt: new Date(2026, 11, 22, 8, 10).getTime(),
  endedAt: new Date(2026, 11, 22, 10, 24).getTime(),
  distanceKm: 186.4,
  kind: 'work',
  source: 'auto',
  purpose: 'Klient; "Tamm"',
  comment: '',
  startLabel: 'Tallinn',
  endLabel: '=HYPERLINK("x")',
  startLatitude: 0,
  startLongitude: 0,
  endLatitude: 0,
  endLongitude: 0,
  odometerStart: 45024,
  odometerEnd: 45210.4,
};

const PROFILE = { ...EMPTY_PROFILE, driverName: 'Ivan Tamm', carPlate: '123 ABC' };

describe('getCsvText', () => {
  it('quotes separators, quotes and line breaks', () => {
    expect(getCsvText('a;b')).toBe('"a;b"');
    expect(getCsvText('say "hi"')).toBe('"say ""hi"""');
    expect(getCsvText('a\nb')).toBe('"a\nb"');
    expect(getCsvText('Tallinn')).toBe('Tallinn');
  });

  it.each(['=1+1', '+372', '-5', '@SUM(A1)', '\t=1'])('neutralises the formula %s', (value) => {
    expect(getCsvText(value)).toBe(`'${value}`);
  });
});

describe('getReportCsv', () => {
  it('writes a BOM, semicolons, decimal commas and only counted trips', () => {
    const csv = getReportCsv([TRIP, { ...TRIP, id: 2, startedAt: TRIP.startedAt + 1, kind: 'personal' }], PROFILE, { kind: 'month', year: 2026, month: 11 });
    const lines = csv.split('\r\n');
    expect(csv.startsWith('\uFEFFKuupäev;Juht;')).toBe(true);
    expect(lines).toHaveLength(3);
    expect(lines.at(1)).toBe(`22.12.2026;Ivan Tamm;123 ABC;08:10;10:24;Tallinn;"'=HYPERLINK(""x"")";"Klient; ""Tamm""";45024;45210;186,40;0,50;93,20`);
  });

  it('writes the rate of the trip date in every row', () => {
    const profile = { ...PROFILE, country: 'fi' as const };
    const january = { ...TRIP, id: 3, startedAt: new Date(2027, 0, 2, 8).getTime(), distanceKm: 100 };
    const december = { ...TRIP, distanceKm: 100 };
    const getRow = (year: number) => getReportCsv([december, january], profile, { kind: 'year', year }).split('\r\n').at(1);
    expect(getRow(2026)).toMatch(/;100,00;0,55;55,00$/);
    expect(getRow(2027)).toMatch(/;100,00;0,58;58,00$/);
  });
});
