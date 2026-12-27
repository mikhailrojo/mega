export type Locale = 'en' | 'et' | 'fi' | 'sv' | 'ru';

type LocaleSettings = {
  languageTag: string;
  name: string;
};

export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_SETTINGS: Record<Locale, LocaleSettings> = {
  en: { languageTag: 'en', name: 'English' },
  et: { languageTag: 'et', name: 'Eesti' },
  fi: { languageTag: 'fi', name: 'Suomi' },
  sv: { languageTag: 'sv', name: 'Svenska' },
  ru: { languageTag: 'ru', name: 'Русский' },
};

export const LOCALES: Locale[] = ['en', 'et', 'fi', 'sv', 'ru'];

export const NON_DEFAULT_LOCALES = LOCALES.filter((locale) => locale !== DEFAULT_LOCALE);

export const getLocalePath = (locale: Locale, path: string) =>
  locale === DEFAULT_LOCALE ? path : `/${locale}${path === '/' ? '' : path}`;
