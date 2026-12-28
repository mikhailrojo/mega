import { describe, expect, it } from 'vitest';
import { getCompanySuggestions, getFinnishCompanySuggestions } from './company.mapper.js';

describe('getCompanySuggestions', () => {
  it('keeps only active companies and maps register fields', () => {
    const companySuggestions = getCompanySuggestions({
      status: 'OK',
      data: [
        { reg_code: 17047649, name: 'Firm and steady OÜ', status: 'R', legal_address: 'Harju maakond, Tallinn' },
        { reg_code: 10000018, name: 'Kustutatud OÜ', status: 'K', legal_address: 'Tartu' },
      ],
    });
    expect(companySuggestions).toEqual([{ regCode: '17047649', name: 'Firm and steady OÜ', address: 'Harju maakond, Tallinn' }]);
  });

  it('caps the list at eight companies', () => {
    const data = Array.from({ length: 12 }, (_, index) => ({ reg_code: index, name: `Firma ${index}`, status: 'R', legal_address: '' }));
    expect(getCompanySuggestions({ status: 'OK', data })).toHaveLength(8);
  });

  it('returns an empty list when the register sends no data', () => {
    expect(getCompanySuggestions({ status: 'OK', data: [] })).toEqual([]);
  });
});

describe('getFinnishCompanySuggestions', () => {
  const getCompany = (value: string, names: { name: string; type: string; endDate?: string }[], endDate?: string) => ({
    businessId: { value },
    names,
    addresses: [{ street: 'Yliopistonkatu', buildingNumber: '4', postCode: '00100', postOffices: [{ city: 'HELSINGFORS', languageCode: '2' }, { city: 'HELSINKI', languageCode: '1' }] }],
    ...(endDate === undefined ? {} : { endDate }),
  });

  it('shows running companies under their current name, prefix matches first', () => {
    const companySuggestions = getFinnishCompanySuggestions(
      {
        totalResults: 3,
        companies: [
          getCompany('1741431-4', [{ name: 'Mediareaktori Oy', type: '1' }]),
          getCompany('2513500-8', [{ name: 'Reaktor Fusion Oy', type: '1', endDate: '2018-12-31' }], '2018-12-31'),
          getCompany('2447229-9', [{ name: 'Reaktor Group Oy', type: '1', endDate: '2026-06-02' }, { name: 'Reaktor Group Oyj', type: '1' }]),
        ],
      },
      'reaktor',
    );
    expect(companySuggestions).toEqual([
      { regCode: '2447229-9', name: 'Reaktor Group Oyj', address: 'Yliopistonkatu 4, 00100 HELSINKI' },
      { regCode: '1741431-4', name: 'Mediareaktori Oy', address: 'Yliopistonkatu 4, 00100 HELSINKI' },
    ]);
  });
});
