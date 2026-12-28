import { CAR_MAKES, type CarMake } from './car-models';

export const MIN_SUGGESTION_QUERY_LENGTH = 2;
export const MAX_SUGGESTIONS = 5;

type ScoredSuggestion = {
  name: string;
  score: number;
};

const EXACT_PREFIX_SCORE = 3;
const WORD_PREFIX_SCORE = 2;
const TOKENS_SCORE = 1;
const NO_MATCH_SCORE = 0;

const getNormalized = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const getWords = (value: string): string[] => getNormalized(value).split(' ').filter((word) => word !== '');

const getScore = (name: string, query: string): number => {
  const normalizedName = getNormalized(name);
  const normalizedQuery = getNormalized(query);
  if (normalizedName.startsWith(normalizedQuery)) {
    return EXACT_PREFIX_SCORE;
  }
  const nameWords = getWords(name);
  if (nameWords.some((word) => word.startsWith(normalizedQuery))) {
    return WORD_PREFIX_SCORE;
  }
  const queryWords = getWords(query);
  const isEveryWordMatched = queryWords.every((queryWord) => nameWords.some((nameWord) => nameWord.startsWith(queryWord)));
  return isEveryWordMatched ? TOKENS_SCORE : NO_MATCH_SCORE;
};

const getMakeNames = (carMake: CarMake): string[] => carMake.models.map((model) => `${carMake.make} ${model}`);

const getAllNames = (): string[] => CAR_MAKES.flatMap(getMakeNames);

export const getCarSuggestions = (query: string): string[] => {
  if (getNormalized(query).length < MIN_SUGGESTION_QUERY_LENGTH) {
    return [];
  }
  const scoredSuggestions = getAllNames().reduce<ScoredSuggestion[]>((suggestions, name) => {
    const score = getScore(name, query);
    return score === NO_MATCH_SCORE ? suggestions : [...suggestions, { name, score }];
  }, []);
  return [...scoredSuggestions]
    .sort((left, right) => right.score - left.score)
    .slice(0, MAX_SUGGESTIONS)
    .map((suggestion) => suggestion.name)
    .filter((name) => getNormalized(name) !== getNormalized(query));
};
