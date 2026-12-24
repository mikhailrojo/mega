import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { useDictionary } from './DictionaryContext';
import type { TargetLang } from './types';

export const useSearch = (query: string, lang: TargetLang) => {
  const { repository } = useDictionary();
  return useQuery({
    queryKey: ['search', query, lang],
    queryFn: () => repository.search(query, lang),
    enabled: query.trim().length > 0,
    placeholderData: keepPreviousData,
  });
};

export const useWord = (id: number) => {
  const { repository } = useDictionary();
  return useQuery({
    queryKey: ['word', id],
    queryFn: () => repository.getWord(id),
  });
};

export const useArticle = (id: number, lang: TargetLang) => {
  const { repository } = useDictionary();
  return useQuery({
    queryKey: ['article', id, lang],
    queryFn: () => repository.getArticle(id, lang),
  });
};

export const usePreviews = (ids: number[], lang: TargetLang) => {
  const { repository } = useDictionary();
  return useQuery({
    queryKey: ['previews', ids, lang],
    queryFn: () => repository.getPreviews(ids, lang),
  });
};
