import { en } from './dictionaries/en.ts';
import { et } from './dictionaries/et.ts';
import { ru } from './dictionaries/ru.ts';
import type { Locale } from './locales.ts';

export type Dictionary = typeof en;

const DICTIONARIES: Record<Locale, Dictionary> = { en, et, ru };

export const getDictionary = (locale: Locale) => DICTIONARIES[locale];
