import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import type { TargetLang } from '../dictionary/types';
import { useLanguage } from '../i18n/LanguageContext';
import type { LanguagePack } from '../packs/types';
import { useColors } from '../theme/colors';
import { CARD_RADIUS, SCREEN_PADDING } from '../theme/layout';
import { ProgressRing } from './ProgressRing';

const BYTES_PER_MEGABYTE = 1_000_000;
const CHECK_ICON_SIZE = 20;
const BADGE_SIZE = 40;
const BADGE_RING_WIDTH = 2;
const PENDING_RING_SIZE = 26;
const PENDING_RING_STROKE = 3;

type LanguageListProps = {
  languages: LanguagePack[];
  selectedCode: TargetLang | null;
  pendingCode: TargetLang | null;
  pendingProgress: number;
  onSelect: (code: TargetLang) => void;
};

const CODE_SEPARATOR = '-';

const getBadgeLabel = (code: TargetLang): string =>
  (code.split(CODE_SEPARATOR).at(0) ?? code).toUpperCase();

export const LanguageList = ({
  languages,
  selectedCode,
  pendingCode,
  pendingProgress,
  onSelect,
}: LanguageListProps) => {
  const colors = useColors();
  const { t } = useLanguage();

  const renderStatus = (code: TargetLang) => {
    if (code === pendingCode) {
      return (
        <ProgressRing
          progress={pendingProgress}
          size={PENDING_RING_SIZE}
          strokeWidth={PENDING_RING_STROKE}
          color={colors.ring}
          trackColor={colors.surfaceMuted}
        />
      );
    }
    if (code === selectedCode) {
      return (
        <Ionicons
          name="checkmark"
          size={CHECK_ICON_SIZE}
          color={colors.accent}
        />
      );
    }
    return null;
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.surface }]}>
      {languages.map((language, index) => {
        const isSelected = language.code === selectedCode;
        return (
          <Pressable
            key={language.code}
            onPress={() => onSelect(language.code)}
            disabled={pendingCode !== null}
            style={({ pressed }) => [
              styles.row,
              {
                backgroundColor: pressed ? colors.surfaceMuted : 'transparent',
                borderTopColor: colors.separator,
                borderTopWidth: index === 0 ? 0 : StyleSheet.hairlineWidth,
              },
            ]}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected }}
          >
            <View
              style={[
                styles.badge,
                isSelected
                  ? { borderColor: colors.ring, borderWidth: BADGE_RING_WIDTH }
                  : { backgroundColor: colors.surfaceMuted },
              ]}
            >
              <Text style={[styles.initial, { color: colors.textPrimary }]}>
                {getBadgeLabel(language.code)}
              </Text>
            </View>
            <View style={styles.label}>
              <Text style={[styles.name, { color: colors.textPrimary }]}>
                {language.name}
              </Text>
              <Text style={[styles.size, { color: colors.textSecondary }]}>
                {(language.size / BYTES_PER_MEGABYTE).toFixed(1)} {t.megabytes}
              </Text>
            </View>
            {renderStatus(language.code)}
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: CARD_RADIUS,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SCREEN_PADDING,
    paddingVertical: 12,
    gap: 14,
  },
  badge: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: BADGE_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  label: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 17,
    textAlign: 'left',
  },
  size: {
    fontSize: 13,
    textAlign: 'left',
  },
});
