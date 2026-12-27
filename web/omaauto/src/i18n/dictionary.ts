import { en } from './dictionaries/en.ts';
import { et } from './dictionaries/et.ts';
import { fi } from './dictionaries/fi.ts';
import { ru } from './dictionaries/ru.ts';
import { sv } from './dictionaries/sv.ts';
import type { Locale } from './locales.ts';

export type Dictionary = typeof en;

const DICTIONARIES: Record<Locale, Dictionary> = { en, et, fi, sv, ru };

export const getDictionary = (locale: Locale) => DICTIONARIES[locale];
