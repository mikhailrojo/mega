import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { WordListItem } from '../components/WordListItem';
import { useDictionary } from '../dictionary/DictionaryContext';
import { usePreviews } from '../dictionary/queries';
import { useLanguage } from '../i18n/LanguageContext';
import type { FavoritesStackParamList } from '../navigation/types';
import { useColors } from '../theme/colors';
import { SCREEN_PADDING } from '../theme/layout';
import { getFavorites, type SavedWord } from '../userData/userDb';

type Navigation = NativeStackNavigationProp<
  FavoritesStackParamList,
  'FavoritesHome'
>;

const LIST_BOTTOM_PADDING = 24;

export const FavoritesScreen = () => {
  const colors = useColors();
  const navigation = useNavigation<Navigation>();
  const { t } = useLanguage();
  const { translationLanguage } = useDictionary();
  const [favorites, setFavorites] = useState<SavedWord[]>([]);
  const { data: previews } = usePreviews(
    favorites.map((item) => item.word_id),
    translationLanguage,
  );

  useFocusEffect(
    useCallback(() => {
      setFavorites(getFavorites());
    }, []),
  );

  return (
    <FlatList
      data={favorites}
      keyExtractor={(item) => String(item.word_id)}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.list}
      renderItem={({ item, index }) => (
        <WordListItem
          word={item.word}
          pos={item.pos}
          preview={previews?.[item.word_id]}
          isFirst={index === 0}
          hasRing
          onPress={() =>
            navigation.navigate('WordDetail', {
              wordId: item.word_id,
              word: item.word,
            })
          }
        />
      )}
      ListEmptyComponent={
        <Text style={[styles.empty, { color: colors.textSecondary }]}>
          {t.favoritesEmpty}
        </Text>
      }
    />
  );
};

const styles = StyleSheet.create({
  list: {
    paddingTop: 8,
    paddingBottom: LIST_BOTTOM_PADDING,
  },
  empty: {
    paddingHorizontal: SCREEN_PADDING * 1.5,
    paddingTop: 24,
    fontSize: 15,
    textAlign: 'center',
  },
});
