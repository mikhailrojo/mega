import React from 'react';
import {
  I18nManager,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { track } from '../analytics/track';
import { useDictionary } from '../dictionary/DictionaryContext';
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGE_NAMES, type UiLanguage } from '../i18n/translations';
import type { SettingsStackParamList } from '../navigation/types';
import { useColors } from '../theme/colors';
import { CARD_RADIUS, SCREEN_PADDING } from '../theme/layout';

type Navigation = NativeStackNavigationProp<
  SettingsStackParamList,
  'SettingsHome'
>;

const LANGUAGES: UiLanguage[] = ['ru', 'en', 'ar'];

export const SettingsScreen = () => {
  const colors = useColors();
  const navigation = useNavigation<Navigation>();
  const { t, language, setLanguage } = useLanguage();
  const { languages, translationLanguage } = useDictionary();
  const translationLanguageName =
    languages.find((option) => option.code === translationLanguage)?.name ??
    translationLanguage;
  const chevronName = I18nManager.isRTL ? 'chevron-back' : 'chevron-forward';

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>
        {t.translationLanguage}
      </Text>
      <Pressable
        onPress={() => navigation.navigate('TranslationLanguage')}
        style={[styles.card, styles.row, { backgroundColor: colors.surface }]}
      >
        <Text style={[styles.rowText, { color: colors.textPrimary }]}>
          {translationLanguageName}
        </Text>
        <Ionicons name={chevronName} size={18} color={colors.textSecondary} />
      </Pressable>
      <Text style={[styles.sectionHint, { color: colors.textSecondary }]}>
        {t.translationLanguageHint}
      </Text>
      <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>
        {t.interfaceLanguage}
      </Text>
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        {LANGUAGES.map((option, index) => (
          <Pressable
            key={option}
            onPress={() => {
              setLanguage(option);
              track('interface_language_changed', { language: option });
            }}
            style={[
              styles.row,
              {
                borderTopColor: colors.separator,
                borderTopWidth: index === 0 ? 0 : StyleSheet.hairlineWidth,
              },
            ]}
            accessibilityRole="radio"
            accessibilityState={{ selected: option === language }}
          >
            <Text style={[styles.rowText, { color: colors.textPrimary }]}>
              {LANGUAGE_NAMES[option]}
            </Text>
            {option === language ? (
              <Ionicons name="checkmark" size={20} color={colors.accent} />
            ) : null}
          </Pressable>
        ))}
      </View>
      <Text style={[styles.sectionHint, { color: colors.textSecondary }]}>
        {t.interfaceLanguageHint}
      </Text>
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Pressable
          onPress={() => navigation.navigate('Feedback')}
          style={({ pressed }) => [
            styles.row,
            pressed ? { backgroundColor: colors.surfaceMuted } : null,
          ]}
        >
          <Text style={[styles.rowText, { color: colors.textPrimary }]}>
            {t.feedbackTitle}
          </Text>
          <Ionicons name={chevronName} size={18} color={colors.textSecondary} />
        </Pressable>
        <Pressable
          onPress={() => navigation.navigate('About')}
          style={({ pressed }) => [
            styles.row,
            {
              borderTopColor: colors.separator,
              borderTopWidth: StyleSheet.hairlineWidth,
            },
            pressed ? { backgroundColor: colors.surfaceMuted } : null,
          ]}
        >
          <Text style={[styles.rowText, { color: colors.textPrimary }]}>
            {t.aboutTitle}
          </Text>
          <Ionicons name={chevronName} size={18} color={colors.textSecondary} />
        </Pressable>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: SCREEN_PADDING,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    paddingHorizontal: SCREEN_PADDING,
    textAlign: 'left',
  },
  sectionHint: {
    fontSize: 13,
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: 20,
    textAlign: 'left',
  },
  card: {
    borderRadius: CARD_RADIUS,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SCREEN_PADDING,
    paddingVertical: 14,
  },
  rowText: {
    fontSize: 17,
  },
});
