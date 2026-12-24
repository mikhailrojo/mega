export type PackFile = {
  file: string;
  size: number;
  hash: string;
};

export type LanguagePack = PackFile & {
  code: string;
  name: string;
  entries: number;
};

export type Manifest = {
  version: string;
  base: PackFile;
  languages: LanguagePack[];
};

export type InstalledDictionary = {
  baseHash: string;
  language: string;
  languageHash: string;
};

export type InstallProgress = (fraction: number) => void;
