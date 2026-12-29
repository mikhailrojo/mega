export type Locale = 'en' | 'et' | 'fi' | 'sv' | 'ru';

export type LocalePaths = Partial<Record<Locale, string>>;

type LocaleSettings = {
  languageTag: string;
  openGraphLocale: string;
  name: string;
};

export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_SETTINGS: Record<Locale, LocaleSettings> = {
  en: { languageTag: 'en', openGraphLocale: 'en_GB', name: 'English' },
  et: { languageTag: 'et', openGraphLocale: 'et_EE', name: 'Eesti' },
  fi: { languageTag: 'fi', openGraphLocale: 'fi_FI', name: 'Suomi' },
  sv: { languageTag: 'sv', openGraphLocale: 'sv_FI', name: 'Svenska' },
  ru: { languageTag: 'ru', openGraphLocale: 'ru_RU', name: 'Русский' },
};

export const LOCALES: Locale[] = ['en', 'et', 'fi', 'sv', 'ru'];

export const NON_DEFAULT_LOCALES = LOCALES.filter((locale) => locale !== DEFAULT_LOCALE);

export const getLocalePath = (locale: Locale, path: string) =>
  locale === DEFAULT_LOCALE ? path : `/${locale}${path === '/' ? '' : path}`;
