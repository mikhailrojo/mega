import { SWEDISH_LANG } from '../constants/config';

export const ATTACH_PACK_SQL = 'ATTACH DATABASE ? AS pack';
export const DETACH_PACK_SQL = 'DETACH DATABASE pack';
export const REPLACE_TRANSLATIONS_SQL = `
  DELETE FROM articles WHERE lang != '${SWEDISH_LANG}';
  DELETE FROM search_translations;
  INSERT INTO articles SELECT * FROM pack.articles;
  INSERT INTO search_translations SELECT * FROM pack.search_translations;
`;
