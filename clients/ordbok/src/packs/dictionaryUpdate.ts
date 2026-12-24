import type { InstalledDictionary, Manifest } from './types';

export type DictionaryUpdate = 'none' | 'base' | 'language';

export const getDictionaryUpdate = (
  installed: InstalledDictionary,
  manifest: Manifest,
): DictionaryUpdate => {
  if (installed.baseHash !== manifest.base.hash) {
    return 'base';
  }
  const language = manifest.languages.find(
    (candidate) => candidate.code === installed.language,
  );
  return language && language.hash !== installed.languageHash
    ? 'language'
    : 'none';
};
