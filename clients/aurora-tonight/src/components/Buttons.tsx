import { Pressable, StyleSheet, Text } from 'react-native';
import { COLORS, FONTS, RADIUS } from '../constants/theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
};

export const PrimaryButton = ({ label, onPress }: ButtonProps) => (
  <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.primary, pressed && styles.pressed]}>
    <Text style={styles.primaryLabel}>{label}</Text>
  </Pressable>
);

export const TextButton = ({ label, onPress }: ButtonProps) => (
  <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.text, pressed && styles.pressed]}>
    <Text style={styles.textLabel}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  primary: { minHeight: 56, borderRadius: RADIUS.button, backgroundColor: COLORS.ink, alignItems: 'center', justifyContent: 'center' },
  primaryLabel: { fontFamily: FONTS.bodyMedium, fontSize: 17, color: COLORS.ground },
  text: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  textLabel: { fontFamily: FONTS.body, fontSize: 16, color: COLORS.muted },
  pressed: { opacity: 0.7 },
});
