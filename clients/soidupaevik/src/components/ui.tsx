import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type KeyboardTypeOptions } from 'react-native';

import { COLORS, FONTS } from '../theme';

type ButtonVariant = 'dark' | 'green' | 'outline' | 'light' | 'text';

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  isDisabled?: boolean;
};

const BUTTON_COLORS: Record<ButtonVariant, { background: string; text: string; border: string }> = {
  dark: { background: COLORS.ink, text: COLORS.background, border: COLORS.ink },
  green: { background: COLORS.green, text: COLORS.white, border: COLORS.green },
  outline: { background: COLORS.card, text: COLORS.ink, border: COLORS.line },
  light: { background: COLORS.nightInk, text: COLORS.night, border: COLORS.nightInk },
  text: { background: 'transparent', text: COLORS.muted, border: 'transparent' },
};

export const Button = ({ title, onPress, variant = 'dark', isDisabled = false }: ButtonProps) => {
  const colors = BUTTON_COLORS[variant];
  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: colors.background, borderColor: colors.border, opacity: isDisabled ? 0.4 : pressed ? 0.85 : 1 }]}
    >
      <Text style={[styles.buttonText, { color: colors.text }]}>{title}</Text>
    </Pressable>
  );
};

type ChipProps = {
  label: string;
  isSelected: boolean;
  onPress: () => void;
};

export const Chip = ({ label, isSelected, onPress }: ChipProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ selected: isSelected }}
    onPress={onPress}
    style={[styles.chip, isSelected ? styles.chipSelected : null]}
  >
    <Text style={[styles.chipText, isSelected ? styles.chipTextSelected : null]}>{label}</Text>
  </Pressable>
);

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  hint?: string;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
};

export const Field = ({ label, value, onChangeText, placeholder, keyboardType, hint, autoCapitalize }: FieldProps) => (
  <View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      accessibilityLabel={label}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={COLORS.personal}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize}
      style={styles.input}
    />
    {hint ? <Text style={styles.hint}>{hint}</Text> : null}
  </View>
);

type BigNumberInputProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
};

export const BigNumberInput = ({ label, value, onChangeText }: BigNumberInputProps) => (
  <View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      accessibilityLabel={label}
      value={value}
      onChangeText={(text) => onChangeText(text.replace(/[^0-9]/g, ''))}
      keyboardType="number-pad"
      style={styles.bigInput}
    />
  </View>
);

export const Label = ({ children }: { children: ReactNode }) => <Text style={styles.label}>{children}</Text>;

export const Title = ({ children }: { children: ReactNode }) => <Text style={styles.title}>{children}</Text>;

export const Muted = ({ children }: { children: ReactNode }) => <Text style={styles.muted}>{children}</Text>;

export const Row = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.row}>
    <Text style={styles.rowLabel}>{label}</Text>
    <Text style={styles.rowValue}>{value}</Text>
  </View>
);

export const styles = StyleSheet.create({
  button: { height: 56, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  buttonText: { fontFamily: FONTS.medium, fontSize: 16 },
  chip: { minHeight: 44, paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: COLORS.line, backgroundColor: COLORS.card, justifyContent: 'center' },
  chipSelected: { backgroundColor: COLORS.ink, borderColor: COLORS.ink },
  chipText: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.ink },
  chipTextSelected: { color: COLORS.background },
  field: { gap: 4 },
  label: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  hint: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  input: { fontFamily: FONTS.regular, fontSize: 18, color: COLORS.ink, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.line },
  bigInput: { fontFamily: FONTS.number, fontSize: 52, lineHeight: 62, letterSpacing: -1.5, color: COLORS.ink, paddingVertical: 4, borderBottomWidth: 2, borderBottomColor: COLORS.ink },
  title: { fontFamily: FONTS.medium, fontSize: 26, lineHeight: 30, color: COLORS.ink },
  muted: { fontFamily: FONTS.regular, fontSize: 15, lineHeight: 22, color: COLORS.muted },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 14, borderTopWidth: 1, borderTopColor: COLORS.softLine },
  rowLabel: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.ink },
  rowValue: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.muted, flexShrink: 1, textAlign: 'right' },
});
