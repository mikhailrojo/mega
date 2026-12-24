import * as SQLite from 'expo-sqlite';

import { HISTORY_LIMIT, USER_DB_NAME } from '../constants/config';

export type SavedWord = {
  word_id: number;
  word: string;
  pos: string;
  saved_at: number;
};

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS favorites (
    word_id INTEGER PRIMARY KEY,
    word TEXT NOT NULL,
    pos TEXT NOT NULL,
    saved_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_favorites_saved_at ON favorites(saved_at DESC);
  CREATE TABLE IF NOT EXISTS history (
    word_id INTEGER PRIMARY KEY,
    word TEXT NOT NULL,
    pos TEXT NOT NULL,
    saved_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_history_saved_at ON history(saved_at DESC);
`;

let database: SQLite.SQLiteDatabase | null = null;

const getDb = (): SQLite.SQLiteDatabase => {
  if (!database) {
    database = SQLite.openDatabaseSync(USER_DB_NAME);
    database.execSync(SCHEMA);
  }
  return database;
};

export const addToHistory = (wordId: number, word: string, pos: string) => {
  const userDb = getDb();
  userDb.runSync(
    'INSERT OR REPLACE INTO history (word_id, word, pos, saved_at) VALUES (?, ?, ?, ?)',
    [wordId, word, pos, Date.now()],
  );
  userDb.runSync(
    'DELETE FROM history WHERE word_id NOT IN (SELECT word_id FROM history ORDER BY saved_at DESC LIMIT ?)',
    [HISTORY_LIMIT],
  );
};

export const getHistory = (): SavedWord[] =>
  getDb().getAllSync<SavedWord>(
    'SELECT word_id, word, pos, saved_at FROM history ORDER BY saved_at DESC',
  );

export const clearHistory = () => {
  getDb().runSync('DELETE FROM history');
};

export const addFavorite = (wordId: number, word: string, pos: string) => {
  getDb().runSync(
    'INSERT OR IGNORE INTO favorites (word_id, word, pos, saved_at) VALUES (?, ?, ?, ?)',
    [wordId, word, pos, Date.now()],
  );
};

export const removeFavorite = (wordId: number) => {
  getDb().runSync('DELETE FROM favorites WHERE word_id = ?', [wordId]);
};

export const isFavorite = (wordId: number): boolean =>
  getDb().getFirstSync<{ word_id: number }>(
    'SELECT word_id FROM favorites WHERE word_id = ?',
    [wordId],
  ) !== null;

export const getFavorites = (): SavedWord[] =>
  getDb().getAllSync<SavedWord>(
    'SELECT word_id, word, pos, saved_at FROM favorites ORDER BY saved_at DESC',
  );
