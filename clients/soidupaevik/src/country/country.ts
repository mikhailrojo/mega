export type Country = 'ee' | 'fi';

export type CustomRate = {
  from: number;
  ratePerKm: number | null;
};

export type PayRule = {
  country: Country;
  customRates: CustomRate[];
};

export const COUNTRIES: Country[] = ['ee', 'fi'];

const OFFICIAL_RATES: Record<Country, { fromYear: number; ratePerKm: number }[]> = {
  ee: [{ fromYear: 2025, ratePerKm: 0.5 }],
  fi: [
    { fromYear: 2025, ratePerKm: 0.59 },
    { fromYear: 2026, ratePerKm: 0.55 },
    { fromYear: 2027, ratePerKm: 0.58 },
  ],
};

export const MONTHLY_LIMITS_EUR: Record<Country, number | null> = { ee: 550, fi: null };

export const PLATE_EXAMPLES: Record<Country, string> = { ee: '123 ABC', fi: 'ABC-123' };

const MAX_RATE_PER_KM = 5;
const FINLAND_REGION_CODE = 'FI';

export const getDefaultCountry = (regionCode: string | null): Country => (regionCode === FINLAND_REGION_CODE ? 'fi' : 'ee');

export const getOfficialRate = (country: Country, timestamp: number): number => {
  const year = new Date(timestamp).getFullYear();
  const rates = OFFICIAL_RATES[country];
  const yearRate = rates.filter(({ fromYear }) => fromYear <= year).at(-1) ?? rates.at(0);
  return yearRate?.ratePerKm ?? 0;
};

const getCustomRate = (customRates: CustomRate[], timestamp: number): number | null => customRates.filter(({ from }) => from <= timestamp).at(-1)?.ratePerKm ?? null;

export const getRateAt = ({ country, customRates }: PayRule, timestamp: number): number => getCustomRate(customRates, timestamp) ?? getOfficialRate(country, timestamp);

export const getEnteredRate = (text: string): number | null => {
  const ratePerKm = Number(text.trim().replace(',', '.'));
  return ratePerKm > 0 && ratePerKm <= MAX_RATE_PER_KM ? ratePerKm : null;
};

export const getRatesWithChange = ({ country, customRates }: PayRule, ratePerKm: number, now: number): CustomRate[] => {
  if (ratePerKm === getRateAt({ country, customRates }, now)) {
    return customRates;
  }
  const from = new Date(now).setHours(0, 0, 0, 0);
  const earlierRates = customRates.filter((customRate) => customRate.from < from);
  const isOfficial = ratePerKm === getOfficialRate(country, now);
  return isOfficial && getCustomRate(earlierRates, from) === null ? earlierRates : [...earlierRates, { from, ratePerKm: isOfficial ? null : ratePerKm }];
};

export const getMigratedRates = (country: Country, legacyRatePerKm: number): CustomRate[] =>
  OFFICIAL_RATES[country].some(({ ratePerKm }) => ratePerKm === legacyRatePerKm) ? [] : [{ from: 0, ratePerKm: legacyRatePerKm }];
