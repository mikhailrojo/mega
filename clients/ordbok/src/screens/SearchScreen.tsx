import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
} from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { WordListItem } from '../components/WordListItem';
import { track } from '../analytics/track';
import {
  SEARCH_DEBOUNCE_MS,
  SEARCH_TRACK_DEBOUNCE_MS,
} from '../constants/config';
import { useDictionary } from '../dictionary/DictionaryContext';
import { usePreviews, useSearch } from '../dictionary/queries';
import { useDebounce } from '../hooks/useDebounce';
import { useLanguage } from '../i18n/LanguageContext';
import type { SearchStackParamList } from '../navigation/types';
import { useColors } from '../theme/colors';
import { SCREEN_PADDING } from '../theme/layout';
import { clearHistory, getHistory, type SavedWord } from '../userData/userDb';

type Navigation = NativeStackNavigationProp<SearchStackParamList, 'SearchHome'>;

const LIST_BOTTOM_PADDING = 24;

export const SearchScreen = () => {
  const colors = useColors();
  const navigation = useNavigation<Navigation>();
  const { t } = useLanguage();
  const { translationLanguage } = useDictionary();
  const [query, setQuery] = useState('');
  const [history, setHistory] = useState<SavedWord[]>([]);
  const debouncedQuery = useDebounce(query, SEARCH_DEBOUNCE_MS);
  const trackedQuery = useDebounce(query, SEARCH_TRACK_DEBOUNCE_MS);
  const { data: hits, isFetching } = useSearch(
    debouncedQuery,
    translationLanguage,
  );
  const { data: trackedHits, isPlaceholderData } = useSearch(
    trackedQuery,
    translationLanguage,
  );
  const { data: previews } = usePreviews(
    history.map((item) => item.word_id),
    translationLanguage,
  );

  useEffect(() => {
    if (!trackedHits || isPlaceholderData || !trackedQuery.trim()) {
      return;
    }
    track('search', {
      query: trackedQuery.trim(),
      lang: translationLanguage,
      resultCount: trackedHits.length,
    });
  }, [trackedHits, isPlaceholderData, trackedQuery, translationLanguage]);

  const hasQuery = query.trim().length > 0;
  const isHistoryShown = !hasQuery && history.length > 0;

  useFocusEffect(
    useCallback(() => {
      setHistory(getHistory());
    }, []),
  );

  useLayoutEffect(() => {
    const handleClear = () => {
      clearHistory();
      setHistory([]);
    };

    navigation.setOptions({
      title: isHistoryShown ? t.recent : '',
      headerRight: isHistoryShown
        ? () => (
            <Pressable onPress={handleClear} hitSlop={8} style={styles.clear}>
              <Text style={[styles.clearText, { color: colors.accent }]}>
                {t.clearHistory}
              </Text>
            </Pressable>
          )
        : undefined,
      headerSearchBarOptions: {
        placeholder: t.searchPlaceholder,
        autoCapitalize: 'none',
        hideWhenScrolling: false,
        onChangeText: (event) => setQuery(event.nativeEvent.text),
        onCancelButtonPress: () => setQuery(''),
      },
    });
  }, [navigation, isHistoryShown, colors.accent, t]);

  const openWord = (wordId: number, word: string) =>
    navigation.navigate('WordDetail', { wordId, word });

  if (!hasQuery) {
    return (
      <FlatList
        data={history}
        keyExtractor={(item) => String(item.word_id)}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={[styles.hint, { color: colors.textSecondary }]}>
            {t.searchHint}
          </Text>
        }
        renderItem={({ item, index }) => (
          <WordListItem
            word={item.word}
            pos={item.pos}
            preview={previews?.[item.word_id]}
            isFirst={index === 0}
            onPress={() => openWord(item.word_id, item.word)}
          />
        )}
      />
    );
  }

  const results = hits ?? [];

  return (
    <FlatList
      data={results}
      keyExtractor={(hit) => String(hit.id)}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={styles.list}
      renderItem={({ item, index }) => (
        <WordListItem
          word={item.word}
          pos={item.pos}
          preview={item.preview}
          isFirst={index === 0}
          onPress={() => openWord(item.id, item.word)}
        />
      )}
      ListEmptyComponent={
        isFetching ? undefined : (
          <Text style={[styles.hint, { color: colors.textSecondary }]}>
            {t.noResults}
          </Text>
        )
      }
    />
  );
};

const styles = StyleSheet.create({
  list: {
    paddingBottom: LIST_BOTTOM_PADDING,
  },
  hint: {
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: 24,
    fontSize: 15,
    textAlign: 'center',
  },
  clear: {
    paddingHorizontal: 8,
  },
  clearText: {
    fontSize: 15,
    fontWeight: '500',
  },
});
