import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS } from '../colors';
import { MAX_SPEED_LIMIT_KMH, MIN_SPEED_LIMIT_KMH, SPEED_LIMIT_STEP_KMH } from '../constants';

type SpeedStepperProps = {
  limitKmh: number;
  onChange: (limitKmh: number) => void;
};

const ARROW_SIZE = 40;

export const SpeedStepper = ({ limitKmh, onChange }: SpeedStepperProps) => {
  const canIncrease = limitKmh + SPEED_LIMIT_STEP_KMH <= MAX_SPEED_LIMIT_KMH;
  const canDecrease = limitKmh - SPEED_LIMIT_STEP_KMH >= MIN_SPEED_LIMIT_KMH;

  return (
    <View style={styles.container}>
      <Pressable
        style={({ pressed }) => [styles.arrowButton, pressed && styles.arrowButtonPressed]}
        onPress={() => onChange(limitKmh + SPEED_LIMIT_STEP_KMH)}
        disabled={!canIncrease}
        hitSlop={12}
      >
        <SymbolView
          name="chevron.up"
          size={ARROW_SIZE}
          weight="semibold"
          tintColor={canIncrease ? COLORS.text : COLORS.disabled}
        />
      </Pressable>

      <View style={styles.valueRow}>
        <Text style={styles.value}>{limitKmh}</Text>
        <Text style={styles.unit}>км/ч</Text>
      </View>

      <Pressable
        style={({ pressed }) => [styles.arrowButton, pressed && styles.arrowButtonPressed]}
        onPress={() => onChange(limitKmh - SPEED_LIMIT_STEP_KMH)}
        disabled={!canDecrease}
        hitSlop={12}
      >
        <SymbolView
          name="chevron.down"
          size={ARROW_SIZE}
          weight="semibold"
          tintColor={canDecrease ? COLORS.text : COLORS.disabled}
        />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 8,
  },
  arrowButton: {
    width: 88,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowButtonPressed: {
    opacity: 0.6,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  value: {
    fontSize: 112,
    fontWeight: '800',
    color: COLORS.text,
    fontVariant: ['tabular-nums'],
  },
  unit: {
    fontSize: 22,
    fontWeight: '600',
    color: COLORS.muted,
  },
});
