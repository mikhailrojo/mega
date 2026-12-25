import type { Strings } from './strings';
import { DE } from './locales/de';
import { EN } from './locales/en';
import { ET } from './locales/et';
import { FI } from './locales/fi';
import { NB } from './locales/nb';
import { RU } from './locales/ru';
import { SV } from './locales/sv';

export type LanguageCode = 'en' | 'et' | 'fi' | 'sv' | 'nb' | 'de' | 'ru';

export type Language = {
  code: LanguageCode;
  nativeName: string;
  locale: string;
  strings: Strings;
};

export const LANGUAGES: Language[] = [
  { code: 'en', nativeName: 'English', locale: 'en-GB', strings: EN },
  { code: 'et', nativeName: 'Eesti', locale: 'et-EE', strings: ET },
  { code: 'fi', nativeName: 'Suomi', locale: 'fi-FI', strings: FI },
  { code: 'sv', nativeName: 'Svenska', locale: 'sv-SE', strings: SV },
  { code: 'nb', nativeName: 'Norsk', locale: 'nb-NO', strings: NB },
  { code: 'de', nativeName: 'Deutsch', locale: 'de-DE', strings: DE },
  { code: 'ru', nativeName: 'Русский', locale: 'ru-RU', strings: RU },
];

const DEFAULT_LANGUAGE = LANGUAGES[0] ?? { code: 'en', nativeName: 'English', locale: 'en-GB', strings: EN };
const NORWEGIAN_ALIASES = ['no', 'nn'];
const NORWEGIAN_CODE: LanguageCode = 'nb';

export const getLanguage = (code: string | undefined): Language =>
  LANGUAGES.find((language) => language.code === code) ?? DEFAULT_LANGUAGE;

export const getDeviceLanguageCode = (deviceLocale: string): LanguageCode => {
  const prefix = deviceLocale.toLowerCase().split('-').at(0) ?? '';
  const normalizedPrefix = NORWEGIAN_ALIASES.includes(prefix) ? NORWEGIAN_CODE : prefix;
  return getLanguage(normalizedPrefix).code;
};
