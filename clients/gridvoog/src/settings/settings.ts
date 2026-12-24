import type { CountryCode, Language } from '../i18n/strings';

export type LanguagePreference = Language | 'auto';

export const COUNTRY_CODES: CountryCode[] = ['EE', 'LV', 'LT', 'FI'];
export const LIVE_COUNTRY_CODES: CountryCode[] = ['EE'];
export const DEFAULT_COUNTRY: CountryCode = 'EE';
export const DEFAULT_LANGUAGE: Language = 'en';
export const LANGUAGES: Language[] = ['ru', 'et', 'en'];
export const LANGUAGE_PREFERENCES: LanguagePreference[] = ['auto', 'ru', 'et', 'en'];

export const getLanguage = (deviceLanguageCode: string | null | undefined): Language =>
  LANGUAGES.find((language) => language === deviceLanguageCode) ?? DEFAULT_LANGUAGE;

export const getResolvedLanguage = (
  preference: LanguagePreference,
  deviceLanguageCode: string | null | undefined,
): Language => (preference === 'auto' ? getLanguage(deviceLanguageCode) : preference);

export const getIsLiveCountry = (country: CountryCode): boolean => LIVE_COUNTRY_CODES.includes(country);

export const getCountry = (regionCode: string | null | undefined): CountryCode => {
  const matchedCountry = COUNTRY_CODES.find((country) => country === regionCode);
  return matchedCountry && getIsLiveCountry(matchedCountry) ? matchedCountry : DEFAULT_COUNTRY;
};

export const getStoredCountry = (storedValue: string | null): CountryCode | null => {
  const matchedCountry = COUNTRY_CODES.find((country) => country === storedValue);
  return matchedCountry && getIsLiveCountry(matchedCountry) ? matchedCountry : null;
};

export const getStoredLanguagePreference = (storedValue: string | null): LanguagePreference | null =>
  LANGUAGE_PREFERENCES.find((preference) => preference === storedValue) ?? null;
