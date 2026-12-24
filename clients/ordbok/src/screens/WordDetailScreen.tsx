import React, { useEffect, useLayoutEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import * as Haptics from 'expo-haptics';

import { track } from '../analytics/track';
import { FormsSection } from '../components/FormsSection';
import { PlayButton } from '../components/PlayButton';
import { PosLabel } from '../components/PosLabel';
import { SenseCard } from '../components/SenseCard';
import { useDictionary } from '../dictionary/DictionaryContext';
import { useArticle, useWord } from '../dictionary/queries';
import { useLanguage } from '../i18n/LanguageContext';
import type { SearchStackParamList } from '../navigation/types';
import { useColors } from '../theme/colors';
import { SERIF_MEDIUM } from '../theme/fonts';
import { CHIP_RADIUS, SCREEN_PADDING } from '../theme/layout';
import {
  addFavorite,
  addToHistory,
  isFavorite,
  removeFavorite,
} from '../userData/userDb';

type Route = RouteProp<SearchStackParamList, 'WordDetail'>;

const FAVORITE_ICON_SIZE = 22;
const CONTENT_BOTTOM_PADDING = 32;

const playFavoriteHaptic = () => {
  if (process.env.EXPO_OS === 'ios') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }
};

export const WordDetailScreen = () => {
  const colors = useColors();
  const navigation = useNavigation();
  const { params } = useRoute<Route>();
  const { t } = useLanguage();
  const { translationLanguage } = useDictionary();
  const { data: word, isLoading } = useWord(params.wordId);
  const { data: article } = useArticle(params.wordId, translationLanguage);
  const [isSaved, setIsSaved] = useState(() => isFavorite(params.wordId));

  useEffect(() => {
    if (word) {
      addToHistory(word.id, word.word, word.pos);
      track('word_open', {
        wordId: word.id,
        word: word.word,
        lang: translationLanguage,
      });
    }
  }, [word, translationLanguage]);

  useLayoutEffect(() => {
    const toggleFavorite = () => {
      if (!word) {
        return;
      }
      if (isSaved) {
        removeFavorite(word.id);
        track('favorite_removed', { wordId: word.id, word: word.word });
      } else {
        addFavorite(word.id, word.word, word.pos);
        track('favorite_added', { wordId: word.id, word: word.word });
      }
      playFavoriteHaptic();
      setIsSaved(!isSaved);
    };

    navigation.setOptions({
      headerRight: () => (
        <Pressable
          onPress={toggleFavorite}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={isSaved ? t.removeFavorite : t.addFavorite}
          testID="favorite-button"
          style={styles.favorite}
        >
          <Ionicons
            name={isSaved ? 'star' : 'star-outline'}
            size={FAVORITE_ICON_SIZE}
            color={isSaved ? colors.ring : colors.textPrimary}
          />
        </Pressable>
      ),
    });
  }, [navigation, word, isSaved, colors, t]);

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
    >
      <View style={styles.hero}>
        <Text style={[styles.word, { color: colors.textPrimary }]} selectable>
          {params.word}
        </Text>
        {word ? (
          <View style={styles.meta}>
            <PlayButton audio={word.audio} />
            {word.phonetic ? (
              <Text style={[styles.phonetic, { color: colors.textSecondary }]}>
                [{word.phonetic}]
              </Text>
            ) : null}
            <PosLabel pos={word.pos} />
          </View>
        ) : null}
      </View>
      {!isLoading && !word ? (
        <Text style={[styles.notice, { color: colors.textSecondary }]}>
          {t.wordNotFound}
        </Text>
      ) : null}
      {word ? <FormsSection forms={word.forms} /> : null}
      {article && !article.isTranslated ? (
        <Text
          style={[
            styles.notice,
            { color: colors.warningFg, backgroundColor: colors.warningBg },
          ]}
        >
          {t.notTranslated}
        </Text>
      ) : null}
      {article?.senses.map((sense, index) => (
        <SenseCard key={index} number={index + 1} sense={sense} />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: 8,
    paddingBottom: CONTENT_BOTTOM_PADDING,
    gap: 12,
  },
  hero: {
    gap: 10,
    paddingBottom: 4,
  },
  word: {
    fontFamily: SERIF_MEDIUM,
    fontSize: 52,
    lineHeight: 58,
    letterSpacing: -1,
    textAlign: 'left',
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  phonetic: {
    fontSize: 15,
  },
  favorite: {
    padding: 6,
  },
  notice: {
    fontSize: 14,
    padding: 12,
    borderRadius: CHIP_RADIUS,
    borderCurve: 'continuous',
    overflow: 'hidden',
    textAlign: 'left',
  },
});
