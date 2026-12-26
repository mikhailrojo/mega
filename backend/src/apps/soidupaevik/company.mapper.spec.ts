import { describe, expect, it } from 'vitest';
import { getCompanySuggestions } from './company.mapper.js';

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
