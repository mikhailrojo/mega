import { describe, expect, it } from 'vitest';

import { getDictionaryUpdate } from './dictionaryUpdate';
import type { InstalledDictionary, Manifest } from './types';

const manifest: Manifest = {
  version: 'base-1',
  base: { file: 'base.base-1.db', size: 10, hash: 'base-1' },
  languages: [
    {
      code: 'ru',
      name: 'Русский',
      entries: 1,
      file: 'ru.ru-1.db',
      size: 5,
      hash: 'ru-1',
    },
  ],
};

const installed: InstalledDictionary = {
  baseHash: 'base-1',
  language: 'ru',
  languageHash: 'ru-1',
};

describe('getDictionaryUpdate', () => {
  it('needs nothing when hashes match', () => {
    expect(getDictionaryUpdate(installed, manifest)).toBe('none');
  });

  it('reinstalls everything when the base changed', () => {
    expect(
      getDictionaryUpdate({ ...installed, baseHash: 'base-0' }, manifest),
    ).toBe('base');
  });

  it('replaces only the language when its pack changed', () => {
    expect(
      getDictionaryUpdate({ ...installed, languageHash: 'ru-0' }, manifest),
    ).toBe('language');
  });

  it('keeps a language the server no longer lists', () => {
    expect(
      getDictionaryUpdate({ ...installed, language: 'xx' }, manifest),
    ).toBe('none');
  });
});
