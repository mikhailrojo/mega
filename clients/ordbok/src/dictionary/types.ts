export type TargetLang = string;

export type Pair = {
  sv: string;
  tr?: string;
  note?: string;
};

export type Sense = {
  translation?: string;
  definition?: string;
  notes?: string[];
  synonyms?: string[];
  antonyms?: string[];
  grammar?: string[];
  examples?: Pair[];
  idioms?: Pair[];
  compounds?: Pair[];
};

export type FormSource = 'lexin' | 'saldo';

export type WordForm = {
  form: string;
  label: string;
  source: FormSource;
};

export type SearchHit = {
  id: number;
  word: string;
  pos: string;
  preview: string | null;
};

export type Word = {
  id: number;
  word: string;
  pos: string;
  phonetic: string | null;
  audio: string | null;
  forms: WordForm[];
};

export type Article = {
  senses: Sense[];
  isTranslated: boolean;
};

export type DictionaryRepository = {
  search: (query: string, lang: TargetLang) => Promise<SearchHit[]>;
  getWord: (id: number) => Promise<Word | null>;
  getArticle: (id: number, lang: TargetLang) => Promise<Article>;
  getPreviews: (
    ids: number[],
    lang: TargetLang,
  ) => Promise<Record<number, string>>;
};
