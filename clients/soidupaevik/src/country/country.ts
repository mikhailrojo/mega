export type Country = 'ee' | 'fi';

export type CountryRules = {
  ratePerKm: number;
  monthlyLimitEur: number | null;
};

export const COUNTRIES: Country[] = ['ee', 'fi'];

export const COUNTRY_RULES: Record<Country, CountryRules> = {
  ee: { ratePerKm: 0.5, monthlyLimitEur: 550 },
  fi: { ratePerKm: 0.55, monthlyLimitEur: null },
};

const FINLAND_REGION_CODE = 'FI';

export const getDefaultCountry = (regionCode: string | null): Country => (regionCode === FINLAND_REGION_CODE ? 'fi' : 'ee');

export const getCountryRate = (country: Country, ratePerKm: number): number => Math.min(COUNTRY_RULES[country].ratePerKm, Math.max(0, ratePerKm));
