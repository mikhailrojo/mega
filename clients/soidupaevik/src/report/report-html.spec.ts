import { describe, expect, it } from 'vitest';
import { LANGUAGES } from '../i18n/strings';
import { EMPTY_PROFILE } from '../storage/profile-defaults';
import { getReportCsv } from './report-csv';
import type { Trip } from '../trips/trip';
import { getReportFileName, getReportHtml } from './report-html';

const TRIP: Trip = {
  id: 1,
  startedAt: new Date(2026, 11, 22, 8, 10).getTime(),
  endedAt: new Date(2026, 11, 22, 10, 24).getTime(),
  distanceKm: 186,
  kind: 'work',
  source: 'auto',
  purpose: 'Клиент <b>',
  comment: '',
  startLabel: 'Tallinn',
  endLabel: 'Tartu',
  startLatitude: 0,
  startLongitude: 0,
  endLatitude: 0,
  endLongitude: 0,
  odometerStart: 45024,
  odometerEnd: 45210,
};

const PROFILE = { ...EMPTY_PROFILE, driverName: 'Ivan Tamm', carPlate: '123 ABC', carModel: 'Toyota', companyName: 'Tamm OÜ', companyRegCode: '123' };

describe('getReportHtml', () => {
  it('prints all required log fields and escapes user text', () => {
    const html = getReportHtml(
      [TRIP],
      PROFILE,
      { kind: 'month', year: 2026, month: 11 },
      new Date(2026, 11, 31).getTime(),
    );
    expect(html).toContain('Sõidupäevik · detsember 2026');
    expect(html).toContain('Ivan Tamm');
    expect(html).toContain('123 ABC');
    expect(html).toContain('45024');
    expect(html).toContain('45210');
    expect(html).toContain('Hüvitis 93,00 €');
    expect(html).toContain('Клиент &lt;b&gt;');
    expect(html).toContain('kuni 550 € kuus');
  });

  it('prints a Finnish ajopäiväkirja without Estonian terms or the monthly limit for Finland', () => {
    const html = getReportHtml(
      [TRIP],
      { ...PROFILE, country: 'fi' },
      { kind: 'month', year: 2026, month: 11 },
      new Date(2026, 11, 31).getTime(),
    );
    expect(html).toContain('Ajopäiväkirja · joulukuu 2026');
    expect(html).toContain('Kilometrikorvaus: 0,55 €/km');
    expect(html).toContain('Mittari alussa');
    expect(html).toContain('Kilometrikorvaus 102,30 €');
    expect(html).not.toContain('550');
    expect(html).not.toContain('Sõidupäevik');
    expect(html).not.toContain('Hüvitis');
  });

  it('groups a year by month in time order with month totals and leaves uncounted trips out', () => {
    const october = { ...TRIP, id: 2, startedAt: new Date(2026, 9, 1, 8).getTime(), endedAt: new Date(2026, 9, 1, 9).getTime(), distanceKm: 1400 };
    const personal = { ...TRIP, id: 3, startedAt: new Date(2026, 9, 2, 8).getTime(), kind: 'personal' as const, startLabel: 'Hidden' };
    const html = getReportHtml([TRIP, october, personal], PROFILE, { kind: 'year', year: 2026 }, new Date(2026, 11, 31).getTime());
    expect(html).toContain('Sõidupäevik · 2026. aasta');
    expect(html.indexOf('oktoober 2026')).toBeLessThan(html.indexOf('detsember 2026'));
    expect(html).toContain('Hüvitis 550,00 €');
    expect(html).toContain('Hüvitis 93,00 €');
    expect(html).toContain('Hüvitis 643,00 €');
    expect(html).not.toContain('Hidden');
  });
});

describe('rate line across New Year', () => {
  it('states the rate of the printed period', () => {
    const profile = { ...PROFILE, country: 'fi' as const };
    const january = { ...TRIP, id: 5, startedAt: new Date(2027, 0, 2, 8).getTime(), endedAt: new Date(2027, 0, 2, 9).getTime(), distanceKm: 100 };
    const december = { ...TRIP, distanceKm: 100 };
    const now = new Date(2027, 0, 5).getTime();
    const oldYear = getReportHtml([december, january], profile, { kind: 'year', year: 2026 }, now);
    const newYear = getReportHtml([december, january], profile, { kind: 'month', year: 2027, month: 0 }, now);
    expect(oldYear).toContain('0,55 €/km');
    expect(oldYear).toContain('Kilometrikorvaus 55,00 €');
    expect(newYear).toContain('0,58 €/km');
    expect(newYear).toContain('Kilometrikorvaus 58,00 €');
  });
});

describe('report language', () => {
  it.each(LANGUAGES)('follows the country and not the app language %s', (language) => {
    const period = { kind: 'month' as const, year: 2026, month: 11 };
    const finnish = { ...PROFILE, country: 'fi' as const, language };
    const estonian = { ...PROFILE, country: 'ee' as const, language };
    expect(getReportHtml([TRIP], finnish, period, 0)).toContain('Ajopäiväkirja · joulukuu 2026');
    expect(getReportHtml([TRIP], estonian, period, 0)).toContain('Sõidupäevik · detsember 2026');
    expect(getReportCsv([TRIP], finnish, period)).toContain('Päivämäärä;Kuljettaja');
    expect(getReportCsv([TRIP], estonian, period)).toContain('Kuupäev;Juht');
  });
});

describe('several rates in one report', () => {
  it('states every rate and the day it starts to apply', () => {
    const profile = { ...PROFILE, country: 'fi' as const, customRates: [{ from: new Date(2026, 11, 20).getTime(), ratePerKm: 0.7 }] };
    const early = { ...TRIP, id: 6, startedAt: new Date(2026, 11, 3, 8).getTime(), distanceKm: 100 };
    const html = getReportHtml([early, { ...TRIP, distanceKm: 100 }], profile, { kind: 'month', year: 2026, month: 11 }, 0);
    expect(html).toContain('Kilometrikorvaus: 0,55 €/km, 22.12.2026 alkaen 0,70 €/km');
    expect(html).toContain('Kilometrikorvaus 125,00 €');
  });
});

describe('getReportFileName', () => {
  it('builds a readable ASCII file name per country', () => {
    expect(getReportFileName('ee', { kind: 'month', year: 2026, month: 11 }, 'pdf')).toBe('Soidupaevik-2026-12.pdf');
    expect(getReportFileName('fi', { kind: 'month', year: 2027, month: 0 }, 'pdf')).toBe('Ajopaivakirja-2027-01.pdf');
    expect(getReportFileName('ee', { kind: 'year', year: 2026 }, 'csv')).toBe('Soidupaevik-2026.csv');
  });
});
