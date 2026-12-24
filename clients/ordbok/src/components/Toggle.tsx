import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useColors } from '../theme/colors';

type Props = {
  title: string;
  isOpen: boolean;
  onPress: () => void;
};

export const Toggle = ({ title, isOpen, onPress }: Props) => {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={styles.toggle}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityState={{ expanded: isOpen }}
    >
      <Text style={[styles.text, { color: colors.accent }]}>{title}</Text>
      <Ionicons
        name={isOpen ? 'chevron-up' : 'chevron-down'}
        size={16}
        color={colors.accent}
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 14,
    fontWeight: '500',
  },
});
