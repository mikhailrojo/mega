import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type KeyboardTypeOptions } from 'react-native';

import { COLORS, FONTS } from '../theme';
import { useKeyboardReveal } from './keyboard-screen';

type ButtonVariant = 'dark' | 'accent' | 'outline' | 'text';

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  isDisabled?: boolean;
};

const BUTTON_COLORS: Record<ButtonVariant, { background: string; text: string; border: string }> = {
  dark: { background: COLORS.ground, text: COLORS.groundInk, border: COLORS.ground },
  accent: { background: COLORS.accent, text: COLORS.accentInk, border: COLORS.accent },
  outline: { background: COLORS.card, text: COLORS.ink, border: COLORS.line },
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
  isMultiline?: boolean;
  onBlur?: () => void;
};

export const Field = ({ label, value, onChangeText, placeholder, keyboardType, hint, autoCapitalize, isMultiline = false, onBlur }: FieldProps) => {
  const reveal = useKeyboardReveal();
  return (
  <View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      accessibilityLabel={label}
      value={value}
      onChangeText={onChangeText}
      onFocus={() => reveal(0)}
      onBlur={onBlur}
      placeholder={placeholder}
      placeholderTextColor={COLORS.faint}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize}
      multiline={isMultiline}
      style={[styles.input, isMultiline ? styles.multiline : null]}
    />
    {hint ? <Text style={styles.hint}>{hint}</Text> : null}
  </View>
  );
};

type BigNumberInputProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  hint?: string;
};

export const BigNumberInput = ({ label, value, onChangeText, hint }: BigNumberInputProps) => {
  const reveal = useKeyboardReveal();
  return (
  <View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      accessibilityLabel={label}
      value={value}
      onChangeText={(text) => onChangeText(text.replace(/[^0-9]/g, ''))}
      onFocus={() => reveal(0)}
      keyboardType="number-pad"
      style={styles.bigInput}
    />
    {hint ? <Text style={styles.hint}>{hint}</Text> : null}
  </View>
  );
};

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
  chipSelected: { backgroundColor: COLORS.ground, borderColor: COLORS.ground },
  chipText: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.ink },
  chipTextSelected: { color: COLORS.groundInk },
  field: { gap: 4 },
  label: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  hint: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  input: { fontFamily: FONTS.regular, fontSize: 18, color: COLORS.ink, minHeight: 52, paddingTop: 10, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: COLORS.line },
  multiline: { minHeight: 110, textAlignVertical: 'top' },
  bigInput: { fontFamily: FONTS.number, fontSize: 46, letterSpacing: -1.5, color: COLORS.ink, minHeight: 72, paddingTop: 6, paddingBottom: 12, borderBottomWidth: 2, borderBottomColor: COLORS.ground },
  title: { fontFamily: FONTS.medium, fontSize: 26, lineHeight: 30, color: COLORS.ink },
  muted: { fontFamily: FONTS.regular, fontSize: 15, lineHeight: 22, color: COLORS.muted },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 14, borderTopWidth: 1, borderTopColor: COLORS.softLine },
  rowLabel: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.ink },
  rowValue: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.muted, flexShrink: 1, textAlign: 'right' },
});
