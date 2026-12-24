/// <reference types="node" />

import { copyFileSync, existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';

import {
  ATTACH_PACK_SQL,
  DETACH_PACK_SQL,
  REPLACE_TRANSLATIONS_SQL,
} from '../packs/packSql';
import type { Manifest } from '../packs/types';
import {
  createSqliteRepository,
  type DictionaryDatabase,
} from './sqliteRepository';

const PACKS_DIRECTORY = 'data/out';
const MANIFEST_PATH = join(PACKS_DIRECTORY, 'manifest.json');

const readManifest = (): Manifest =>
  JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));

const createDictionary = (lang: string): DictionaryDatabase => {
  const manifest = readManifest();
  const pack = manifest.languages.find((language) => language.code === lang);
  const path = join(mkdtempSync(join(tmpdir(), 'ordbok-')), 'dictionary.db');
  copyFileSync(join(PACKS_DIRECTORY, manifest.base.file), path);
  const database = new DatabaseSync(path);
  database
    .prepare(ATTACH_PACK_SQL)
    .run(join(PACKS_DIRECTORY, pack?.file ?? ''));
  database.exec(REPLACE_TRANSLATIONS_SQL);
  database.exec(DETACH_PACK_SQL);
  return {
    getAllAsync: async (source, params) =>
      JSON.parse(JSON.stringify(database.prepare(source).all(...params))),
    getFirstAsync: async (source, params) =>
      JSON.parse(
        JSON.stringify(database.prepare(source).get(...params) ?? null),
      ),
  };
};

describe.skipIf(!existsSync(MANIFEST_PATH))('sqliteRepository', () => {
  const repositories = {
    ru: createSqliteRepository(createDictionary('ru')),
    en: createSqliteRepository(createDictionary('en')),
    fa: createSqliteRepository(createDictionary('fa')),
  };
  const repository = repositories.ru;
  const firstWords = async (query: string, lang: keyof typeof repositories) =>
    (await repositories[lang].search(query, lang))
      .slice(0, 3)
      .map((hit) => hit.word);

  it('finds the headword by an inflected form first', async () => {
    expect((await firstWords('gick', 'ru'))[0]).toBe('går');
  });

  it('finds verbs by infinitive', async () => {
    expect((await firstWords('äta', 'ru'))[0]).toBe('äter');
  });

  it('finds participles that only SALDO knows', async () => {
    expect(await firstWords('gångna', 'ru')).toContain('går');
  });

  it.each([
    ['gar', 'går'],
    ['ata', 'äter'],
    ['bjorn', 'björn'],
    ['oga', 'öga'],
  ])('finds words typed without swedish letters: %s', async (query, word) => {
    expect(await firstWords(query, 'ru')).toContain(word);
  });

  it('keeps exact matches above folded ones', async () => {
    expect((await firstWords('har', 'ru'))[0]).toBe('har');
  });

  it('does not fold a query that has swedish letters', async () => {
    expect(await firstWords('gå', 'ru')).not.toContain('garage');
  });

  it('finds swedish words by russian translation', async () => {
    expect(await firstWords('дом', 'ru')).toContain('hus');
  });

  it('finds swedish words by english translation', async () => {
    expect(await firstWords('house', 'en')).toContain('hus');
  });

  it('returns the article in the chosen language', async () => {
    const [hit] = await repository.search('hus', 'ru');
    const article = await repository.getArticle(hit.id, 'ru');
    expect(article.isTranslated).toBe(true);
    expect(article.senses[0].translation).toBe('дом');
  });

  it('finds swedish words by persian translation', async () => {
    expect(await firstWords('خانه', 'fa')).toContain('hus');
  });

  it('falls back to the swedish article when a word has no translation', async () => {
    const [hit] = await repositories.fa.search('hus', 'fa');
    const article = await repositories.ru.getArticle(hit.id, 'uk');
    expect(article.isTranslated).toBe(false);
    expect(article.senses[0].definition).toBeTruthy();
    expect(article.senses[0].translation).toBeUndefined();
  });

  it('loads lexin and saldo forms for a word', async () => {
    const [hit] = await repository.search('hus', 'en');
    const word = await repository.getWord(hit.id);
    expect(word?.forms.map((form) => form.source)).toContain('saldo');
    expect(word?.forms.map((form) => form.form)).toContain('husen');
  });
});
