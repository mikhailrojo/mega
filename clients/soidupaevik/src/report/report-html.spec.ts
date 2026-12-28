import { describe, expect, it } from 'vitest';
import { EMPTY_PROFILE } from '../storage/profile-defaults';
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
      { year: 2026, month: 11 },
      { workKm: 186, compensationEur: 93 },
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
      { ...PROFILE, country: 'fi', ratePerKm: 0.55 },
      { year: 2026, month: 11 },
      { workKm: 186, compensationEur: 102.3 },
      new Date(2026, 11, 31).getTime(),
    );
    expect(html).toContain('Ajopäiväkirja · joulukuu 2026');
    expect(html).toContain('Kilometrikorvaus: 0,55 €/km');
    expect(html).toContain('Mittarilukema alussa');
    expect(html).toContain('Kilometrikorvaus 102,30 €');
    expect(html).not.toContain('550');
    expect(html).not.toContain('Sõidupäevik');
    expect(html).not.toContain('Hüvitis');
  });
});

describe('getReportFileName', () => {
  it('builds a readable ASCII file name per country', () => {
    expect(getReportFileName('ee', { year: 2026, month: 11 })).toBe('Soidupaevik-2026-12.pdf');
    expect(getReportFileName('fi', { year: 2027, month: 0 })).toBe('Ajopaivakirja-2027-01.pdf');
  });
});
