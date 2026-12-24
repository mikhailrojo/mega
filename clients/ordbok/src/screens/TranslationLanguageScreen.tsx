import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { LanguageList } from '../components/LanguageList';
import { useDictionary } from '../dictionary/DictionaryContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useColors } from '../theme/colors';
import { SCREEN_PADDING } from '../theme/layout';

export const TranslationLanguageScreen = () => {
  const colors = useColors();
  const { t } = useLanguage();
  const {
    languages,
    translationLanguage,
    pendingLanguage,
    pendingProgress,
    setTranslationLanguage,
  } = useDictionary();

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.hint, { color: colors.textSecondary }]}>
        {t.translationLanguageHint}
      </Text>
      <LanguageList
        languages={languages}
        selectedCode={translationLanguage}
        pendingCode={pendingLanguage}
        pendingProgress={pendingProgress}
        onSelect={setTranslationLanguage}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: SCREEN_PADDING,
    gap: 8,
  },
  hint: {
    fontSize: 13,
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: 8,
    textAlign: 'left',
  },
});
