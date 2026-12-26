import { getLocales } from 'expo-localization';

import { LANGUAGES, STRINGS_BY_LANGUAGE, type Language, type LanguageSetting, type Strings } from './strings';

const FALLBACK_LANGUAGE: Language = 'en';

const getIsLanguage = (code: string | null | undefined): code is Language => LANGUAGES.some((language) => language === code);

export const getDeviceLanguage = (): Language => {
  const code = getLocales().at(0)?.languageCode;
  return getIsLanguage(code) ? code : FALLBACK_LANGUAGE;
};

export const getResolvedLanguage = (setting: LanguageSetting): Language => (setting === 'auto' ? getDeviceLanguage() : setting);

export const getStrings = (setting: LanguageSetting): Strings => STRINGS_BY_LANGUAGE[getResolvedLanguage(setting)];
