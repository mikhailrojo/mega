export type QueryScript = 'latin' | 'cyrillic' | 'arabic';

const CYRILLIC = /[Ѐ-ӿ]/;
const ARABIC = /[؀-ۿ]/;
const ARABIC_DIACRITICS = /[ً-ْٰ]/g;
const WHITESPACE = /\s+/g;

export const normalizeQuery = (query: string): string =>
  query
    .normalize('NFC')
    .replace(ARABIC_DIACRITICS, '')
    .replace(WHITESPACE, ' ')
    .trim()
    .toLowerCase();

export const detectScript = (query: string): QueryScript => {
  if (CYRILLIC.test(query)) {
    return 'cyrillic';
  }
  if (ARABIC.test(query)) {
    return 'arabic';
  }
  return 'latin';
};

const FOLDED_LETTERS: Record<string, string> = {
  å: 'a',
  ä: 'a',
  ö: 'o',
  é: 'e',
  è: 'e',
  ü: 'u',
};
const FOLDABLE_LETTER = /[åäöéèü]/g;

export const foldLetters = (query: string): string =>
  query.replace(FOLDABLE_LETTER, (letter) => FOLDED_LETTERS[letter]);

const MAX_CHARACTER = String.fromCharCode(0xffff);

export const getPrefixUpperBound = (prefix: string): string =>
  `${prefix}${MAX_CHARACTER}`;
