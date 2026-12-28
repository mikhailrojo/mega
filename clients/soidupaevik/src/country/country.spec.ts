import { describe, expect, it } from 'vitest';

import { COUNTRY_RULES, getCountryRate, getDefaultCountry } from './country';

describe('getDefaultCountry', () => {
  it('picks Finland for a Finnish region and Estonia otherwise', () => {
    expect(getDefaultCountry('FI')).toBe('fi');
    expect(getDefaultCountry('EE')).toBe('ee');
    expect(getDefaultCountry(null)).toBe('ee');
  });
});

describe('COUNTRY_RULES', () => {
  it('has a monthly limit only in Estonia', () => {
    expect(COUNTRY_RULES.ee).toEqual({ ratePerKm: 0.5, monthlyLimitEur: 550 });
    expect(COUNTRY_RULES.fi).toEqual({ ratePerKm: 0.55, monthlyLimitEur: null });
  });
});

describe('getCountryRate', () => {
  it('keeps the rate within the tax-free maximum of the country', () => {
    expect(getCountryRate('ee', 0.6)).toBe(0.5);
    expect(getCountryRate('fi', 0.6)).toBe(0.55);
    expect(getCountryRate('ee', 0.3)).toBe(0.3);
    expect(getCountryRate('fi', -1)).toBe(0);
  });
});
