import { SEARCH_LIMIT, SWEDISH_LANG } from '../constants/config';
import {
  detectScript,
  foldLetters,
  getPrefixUpperBound,
  normalizeQuery,
} from './normalizeQuery';
import type {
  Article,
  DictionaryRepository,
  SearchHit,
  Sense,
  TargetLang,
  Word,
  WordForm,
} from './types';

const UNRANKED = 999999;

type QueryParam = string | number;

export type DictionaryDatabase = {
  getAllAsync: <T>(source: string, params: QueryParam[]) => Promise<T[]>;
  getFirstAsync: <T>(source: string, params: QueryParam[]) => Promise<T | null>;
};

type LemmaRow = {
  id: number;
  word: string;
  pos: string;
  phonetic: string | null;
  audio: string | null;
};

type SearchColumn = 'form' | 'folded';

const getSwedishSearchSql = (column: SearchColumn) => `
  SELECT l.id, l.word, l.pos, a.preview
  FROM search_forms s
  JOIN lemmas l ON l.id = s.lemma_id
  LEFT JOIN articles a ON a.lemma_id = l.id AND a.lang = ?
  WHERE s.${column} >= ? AND s.${column} < ?
  GROUP BY l.id
  ORDER BY
    MIN(CASE WHEN s.form = ? THEN 0 ELSE 1 END),
    MIN(CASE WHEN s.folded = ? THEN 0 ELSE 1 END),
    instr(l.word, ' ') > 0,
    MAX(s.is_headword) DESC,
    COALESCE(l.rank, ${UNRANKED}),
    length(l.word)
  LIMIT ?`;

const SWEDISH_SEARCH_SQL: Record<SearchColumn, string> = {
  form: getSwedishSearchSql('form'),
  folded: getSwedishSearchSql('folded'),
};

const TRANSLATION_SEARCH_SQL = `
  SELECT l.id, l.word, l.pos, a.preview
  FROM search_translations t
  JOIN lemmas l ON l.id = t.lemma_id
  LEFT JOIN articles a ON a.lemma_id = l.id AND a.lang = ?
  WHERE t.lang = ? AND t.token >= ? AND t.token < ?
  GROUP BY l.id
  ORDER BY
    MIN(CASE WHEN t.token = ? THEN 0 ELSE 1 END),
    COALESCE(l.rank, ${UNRANKED}),
    length(l.word)
  LIMIT ?`;

const getUniqueHits = (hits: SearchHit[]): SearchHit[] =>
  hits.filter(
    (hit, index) =>
      hits.findIndex((candidate) => candidate.id === hit.id) === index,
  );

export const createSqliteRepository = (
  database: DictionaryDatabase,
): DictionaryRepository => {
  const searchSwedish = (query: string, lang: TargetLang) => {
    const foldedQuery = foldLetters(query);
    const column: SearchColumn = foldedQuery === query ? 'folded' : 'form';
    return database.getAllAsync<SearchHit>(SWEDISH_SEARCH_SQL[column], [
      lang,
      query,
      getPrefixUpperBound(query),
      query,
      foldedQuery,
      SEARCH_LIMIT,
    ]);
  };

  const searchTranslations = (query: string, lang: TargetLang) =>
    database.getAllAsync<SearchHit>(TRANSLATION_SEARCH_SQL, [
      lang,
      lang,
      query,
      getPrefixUpperBound(query),
      query,
      SEARCH_LIMIT,
    ]);

  const search = async (
    rawQuery: string,
    lang: TargetLang,
  ): Promise<SearchHit[]> => {
    const query = normalizeQuery(rawQuery);
    if (!query) {
      return [];
    }
    const swedishHits =
      detectScript(query) === 'latin' ? await searchSwedish(query, lang) : [];
    const translationHits = await searchTranslations(query, lang);
    return getUniqueHits([...swedishHits, ...translationHits]).slice(
      0,
      SEARCH_LIMIT,
    );
  };

  const getWord = async (id: number): Promise<Word | null> => {
    const lemma = await database.getFirstAsync<LemmaRow>(
      'SELECT id, word, pos, phonetic, audio FROM lemmas WHERE id = ?',
      [id],
    );
    if (!lemma) {
      return null;
    }
    const forms = await database.getAllAsync<WordForm>(
      'SELECT form, label, source FROM forms WHERE lemma_id = ? ORDER BY source, position',
      [id],
    );
    return { ...lemma, forms };
  };

  const getArticleBody = async (
    id: number,
    lang: TargetLang,
  ): Promise<Sense[] | null> => {
    const row = await database.getFirstAsync<{ body: string }>(
      'SELECT body FROM articles WHERE lemma_id = ? AND lang = ?',
      [id, lang],
    );
    return row ? JSON.parse(row.body) : null;
  };

  const getArticle = async (id: number, lang: TargetLang): Promise<Article> => {
    const senses = await getArticleBody(id, lang);
    if (senses) {
      return { senses, isTranslated: true };
    }
    const swedishSenses = await getArticleBody(id, SWEDISH_LANG);
    return { senses: swedishSenses ?? [], isTranslated: false };
  };

  const getPreviews = async (
    ids: number[],
    lang: TargetLang,
  ): Promise<Record<number, string>> => {
    if (!ids.length) {
      return {};
    }
    const placeholders = ids.map(() => '?').join(', ');
    const rows = await database.getAllAsync<{
      lemma_id: number;
      preview: string;
    }>(
      `SELECT lemma_id, preview FROM articles
       WHERE lang = ? AND preview IS NOT NULL AND lemma_id IN (${placeholders})`,
      [lang, ...ids],
    );
    return Object.fromEntries(rows.map((row) => [row.lemma_id, row.preview]));
  };

  return { search, getWord, getArticle, getPreviews };
};
