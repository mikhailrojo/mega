import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { formatPartOfSpeech } from '../i18n/formatLabels';
import { useLanguage } from '../i18n/LanguageContext';
import { useColors } from '../theme/colors';

export const PosLabel = ({ pos }: { pos: string }) => {
  const colors = useColors();
  const { t } = useLanguage();
  return (
    <Text style={[styles.text, { color: colors.textTertiary }]}>
      {formatPartOfSpeech(pos, t)}
    </Text>
  );
};

const styles = StyleSheet.create({
  text: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
});
