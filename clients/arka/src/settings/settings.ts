import type { Language } from '../i18n/strings';

export type LanguagePreference = Language | 'auto';

export const DEFAULT_LANGUAGE: Language = 'en';
export const LANGUAGES: Language[] = ['ru', 'et', 'en'];
export const LANGUAGE_PREFERENCES: LanguagePreference[] = ['auto', 'ru', 'et', 'en'];

export const getLanguage = (deviceLanguageCode: string | null | undefined): Language =>
  LANGUAGES.find((language) => language === deviceLanguageCode) ?? DEFAULT_LANGUAGE;

export const getResolvedLanguage = (
  preference: LanguagePreference,
  deviceLanguageCode: string | null | undefined,
): Language => (preference === 'auto' ? getLanguage(deviceLanguageCode) : preference);

export const getStoredLanguagePreference = (storedValue: string | null): LanguagePreference | null =>
  LANGUAGE_PREFERENCES.find((preference) => preference === storedValue) ?? null;
