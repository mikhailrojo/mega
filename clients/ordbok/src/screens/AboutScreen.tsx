import React from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Application from 'expo-application';

import { useLanguage } from '../i18n/LanguageContext';
import { useColors } from '../theme/colors';
import { CARD_RADIUS, SCREEN_PADDING } from '../theme/layout';

type Source = {
  name: string;
  author: string;
  license: string;
  url: string;
};

const SOURCES: Source[] = [
  {
    name: 'Lexin',
    author: 'Institutet för språk och folkminnen (Isof)',
    license: 'CC BY 4.0',
    url: 'https://sprakresurser.isof.se/lexin/',
  },
  {
    name: 'SALDO',
    author: 'Språkbanken Text, Göteborgs universitet',
    license: 'CC BY 4.0',
    url: 'https://spraakbanken.gu.se/en/resources/saldom',
  },
];

export const AboutScreen = () => {
  const colors = useColors();
  const { t } = useLanguage();
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.text, { color: colors.textPrimary }]}>
        {t.aboutText}
      </Text>
      <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>
        {t.sourcesTitle}
      </Text>
      {SOURCES.map((source) => (
        <Pressable
          key={source.name}
          onPress={() => Linking.openURL(source.url)}
          style={[styles.source, { backgroundColor: colors.surface }]}
          accessibilityRole="link"
        >
          <Text style={[styles.sourceName, { color: colors.textPrimary }]}>
            {source.name}
          </Text>
          <Text style={[styles.sourceMeta, { color: colors.textSecondary }]}>
            {source.author}
          </Text>
          <View style={styles.sourceFooter}>
            <Text style={[styles.sourceMeta, { color: colors.textSecondary }]}>
              {source.license}
            </Text>
            <Text style={[styles.sourceMeta, { color: colors.accent }]}>
              {source.url}
            </Text>
          </View>
        </Pressable>
      ))}
      <Text style={[styles.version, { color: colors.textSecondary }]}>
        {`${t.version} ${Application.nativeApplicationVersion ?? ''}`}
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: SCREEN_PADDING,
    gap: 12,
  },
  text: {
    fontSize: 16,
    lineHeight: 23,
    textAlign: 'left',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 12,
    textAlign: 'left',
  },
  source: {
    padding: SCREEN_PADDING,
    borderRadius: CARD_RADIUS,
    borderCurve: 'continuous',
    gap: 4,
  },
  sourceName: {
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'left',
  },
  sourceMeta: {
    fontSize: 13,
    textAlign: 'left',
  },
  sourceFooter: {
    gap: 2,
  },
  version: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 16,
  },
});
