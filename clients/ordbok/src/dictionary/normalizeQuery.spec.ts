import { describe, expect, it } from 'vitest';

import { detectScript, foldLetters, normalizeQuery } from './normalizeQuery';

describe('foldLetters', () => {
  it('replaces swedish letters with plain latin ones', () => {
    expect(foldLetters('björn går och äter')).toBe('bjorn gar och ater');
  });

  it('keeps words without special letters as they are', () => {
    expect(foldLetters('hus')).toBe('hus');
  });
});

describe('normalizeQuery', () => {
  it('lowercases, trims and collapses spaces', () => {
    expect(normalizeQuery('  Går   Igenom ')).toBe('går igenom');
  });

  it('composes decomposed swedish letters', () => {
    expect(normalizeQuery('går')).toBe('går');
  });

  it('drops arabic diacritics', () => {
    expect(normalizeQuery('بَيْت')).toBe('بيت');
  });
});

describe('detectScript', () => {
  it.each([
    ['hus', 'latin'],
    ['äter', 'latin'],
    ['дом', 'cyrillic'],
    ['بيت', 'arabic'],
  ])('detects %s as %s', (query, script) => {
    expect(detectScript(query)).toBe(script);
  });
});
