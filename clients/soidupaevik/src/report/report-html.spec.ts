import { describe, expect, it } from 'vitest';
import { EMPTY_PROFILE } from '../storage/profile-defaults';
import { getReportHtml } from './report-html';

describe('getReportHtml', () => {
  it('prints all required log fields and escapes user text', () => {
    const html = getReportHtml(
      [
        {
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
        },
      ],
      { ...EMPTY_PROFILE, driverName: 'Ivan Tamm', carPlate: '123 ABC', carModel: 'Toyota', companyName: 'Tamm OÜ', companyRegCode: '123' },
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
  });
});
