import { Directory, File, Paths } from 'expo-file-system';
import * as SQLite from 'expo-sqlite';

import { DICTIONARY_DB_NAME } from '../constants/config';
import { getPackUrl } from './packsApi';
import {
  ATTACH_PACK_SQL,
  DETACH_PACK_SQL,
  REPLACE_TRANSLATIONS_SQL,
} from './packSql';
import type { InstallProgress, LanguagePack, PackFile } from './types';

const DICTIONARY_DIRECTORY = 'dictionary';
const LANGUAGE_PACK_FILE = 'language-pack.db';
const FILE_URI_PREFIX = /^file:\/\//;

const getDictionaryDirectory = (): Directory => {
  const directory = new Directory(Paths.document, DICTIONARY_DIRECTORY);
  directory.create({ idempotent: true, intermediates: true });
  return directory;
};

const getFilePath = (file: File): string =>
  decodeURIComponent(file.uri.replace(FILE_URI_PREFIX, ''));

const download = (
  pack: PackFile,
  destination: File,
  onBytes: (bytesWritten: number) => void,
): Promise<File> =>
  File.downloadFileAsync(getPackUrl(pack.file), destination, {
    idempotent: true,
    onProgress: ({ bytesWritten }) => onBytes(bytesWritten),
  });

export const hasDictionaryFile = (): boolean =>
  new File(getDictionaryDirectory(), DICTIONARY_DB_NAME).exists;

export const openDictionary = (): Promise<SQLite.SQLiteDatabase> =>
  SQLite.openDatabaseAsync(
    DICTIONARY_DB_NAME,
    undefined,
    getDictionaryDirectory().uri,
  );

export const installLanguage = async (
  database: SQLite.SQLiteDatabase,
  language: LanguagePack,
  onProgress: InstallProgress,
): Promise<undefined> => {
  const packFile = new File(getDictionaryDirectory(), LANGUAGE_PACK_FILE);
  await download(language, packFile, (bytesWritten) =>
    onProgress(bytesWritten / language.size),
  );
  await database.runAsync(ATTACH_PACK_SQL, [getFilePath(packFile)]);
  try {
    await database.withTransactionAsync(() =>
      database.execAsync(REPLACE_TRANSLATIONS_SQL),
    );
  } finally {
    await database.execAsync(DETACH_PACK_SQL);
    packFile.delete();
  }
};

export const installDictionary = async (
  base: PackFile,
  language: LanguagePack,
  onProgress: InstallProgress,
): Promise<SQLite.SQLiteDatabase> => {
  const totalBytes = base.size + language.size;
  await SQLite.deleteDatabaseAsync(
    DICTIONARY_DB_NAME,
    getDictionaryDirectory().uri,
  ).catch(() => undefined);
  await download(
    base,
    new File(getDictionaryDirectory(), DICTIONARY_DB_NAME),
    (bytesWritten) => onProgress(bytesWritten / totalBytes),
  );
  const database = await openDictionary();
  await installLanguage(database, language, (fraction) =>
    onProgress((base.size + fraction * language.size) / totalBytes),
  );
  return database;
};
