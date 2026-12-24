import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';

import { DEMO_TRANSLATIONS, DEMO_WORD } from '../constants/demoTranslations';
import { useLanguage } from '../i18n/LanguageContext';
import { useColors } from '../theme/colors';
import { SERIF_MEDIUM } from '../theme/fonts';
import { ProgressRing } from './ProgressRing';

const APP_ICON = require('../../assets/icon.png');
const RING_SIZE = 168;
const RING_STROKE = 6;
const ICON_SIZE = 112;
const ICON_RADIUS = 26;
const TRANSLATION_INTERVAL_MS = 1600;
const PERCENT = 100;
const FADE_DURATION_MS = 220;

export const DownloadProgress = ({ progress }: { progress: number }) => {
  const colors = useColors();
  const { t } = useLanguage();
  const [translationIndex, setTranslationIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(
      () =>
        setTranslationIndex((index) => (index + 1) % DEMO_TRANSLATIONS.length),
      TRANSLATION_INTERVAL_MS,
    );
    return () => clearInterval(timer);
  }, []);

  const [language, translation] = DEMO_TRANSLATIONS[translationIndex];

  return (
    <Animated.View entering={FadeInDown.duration(400)} style={styles.container}>
      <View style={styles.ring}>
        <ProgressRing
          progress={progress}
          size={RING_SIZE}
          strokeWidth={RING_STROKE}
          color={colors.ring}
          trackColor={colors.surfaceMuted}
        />
        <Image source={APP_ICON} style={styles.icon} />
      </View>
      <Text style={[styles.percent, { color: colors.textPrimary }]}>
        {Math.round(progress * PERCENT)}%
      </Text>
      <Text style={[styles.status, { color: colors.textSecondary }]}>
        {t.setupDownloading}
      </Text>
      <View style={styles.demo}>
        <Text style={[styles.word, { color: colors.textPrimary }]}>
          {DEMO_WORD}
        </Text>
        <Animated.View
          key={translationIndex}
          entering={FadeIn.duration(FADE_DURATION_MS)}
          exiting={FadeOut.duration(FADE_DURATION_MS)}
          style={styles.translation}
        >
          <Text style={[styles.language, { color: colors.accent }]}>
            {language}
          </Text>
          <Text style={[styles.translationText, { color: colors.textPrimary }]}>
            {translation}
          </Text>
        </Animated.View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 8,
  },
  ring: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  icon: {
    position: 'absolute',
    width: ICON_SIZE,
    height: ICON_SIZE,
    borderRadius: ICON_RADIUS,
    borderCurve: 'continuous',
  },
  percent: {
    fontSize: 34,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  status: {
    fontSize: 15,
  },
  demo: {
    alignItems: 'center',
    marginTop: 36,
    minHeight: 110,
  },
  word: {
    fontFamily: SERIF_MEDIUM,
    fontSize: 40,
    letterSpacing: -0.5,
  },
  translation: {
    alignItems: 'center',
    gap: 2,
    marginTop: 6,
  },
  language: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  translationText: {
    fontSize: 20,
    fontWeight: '500',
  },
});
