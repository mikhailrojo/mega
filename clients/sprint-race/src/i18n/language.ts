import { getLocales } from 'expo-localization';

export type Language = 'ru' | 'en' | 'et';

export const LANGUAGES: Language[] = ['ru', 'en', 'et'];

export const LANGUAGE_NAMES: Record<Language, string> = { ru: 'Русский', en: 'English', et: 'Eesti' };

export const LOCALE_TAGS: Record<Language, string> = { ru: 'ru-RU', en: 'en-GB', et: 'et-EE' };

const getIsLanguage = (value: string | null | undefined): value is Language => LANGUAGES.some((language) => language === value);

export const getDeviceLanguage = (): Language => {
  const deviceLanguage = getLocales().at(0)?.languageCode;
  return getIsLanguage(deviceLanguage) ? deviceLanguage : 'en';
};
