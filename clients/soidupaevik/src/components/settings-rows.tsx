import { Children, Fragment, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type KeyboardTypeOptions } from 'react-native';

import { COLORS, FONTS } from '../theme';
import { useKeyboardReveal } from './keyboard-screen';

export type RowValueTone = 'muted' | 'accent' | 'ink';

type SettingsGroupProps = {
  title?: string;
  footnote?: string;
  isHighlighted?: boolean;
  children: ReactNode;
};

export const SettingsGroup = ({ title, footnote, isHighlighted = false, children }: SettingsGroupProps) => {
  const rows = Children.toArray(children);
  return (
    <View style={rowStyles.groupBlock}>
      {title === undefined ? null : <Text style={rowStyles.groupTitle}>{title}</Text>}
      <View style={[rowStyles.group, isHighlighted ? rowStyles.groupHighlighted : null]}>
        {rows.map((row, index) => (
          <Fragment key={index}>
            {index > 0 ? <View style={rowStyles.separator} /> : null}
            {row}
          </Fragment>
        ))}
      </View>
      {footnote === undefined ? null : <Text style={rowStyles.footnote}>{footnote}</Text>}
    </View>
  );
};

const RowLabel = ({ label, subtitle }: { label: string; subtitle?: string }) => (
  <View style={rowStyles.labelBlock}>
    <Text style={rowStyles.label}>{label}</Text>
    {subtitle === undefined ? null : <Text style={rowStyles.subtitle}>{subtitle}</Text>}
  </View>
);

type SettingsRowProps = {
  label: string;
  subtitle?: string;
  value?: string;
  tone?: RowValueTone;
  onPress?: () => void;
};

export const SettingsRow = ({ label, subtitle, value, tone = 'muted', onPress }: SettingsRowProps) => (
  <Pressable accessibilityRole={onPress === undefined ? undefined : 'button'} disabled={onPress === undefined} onPress={onPress} style={rowStyles.row}>
    <RowLabel label={label} {...(subtitle === undefined ? {} : { subtitle })} />
    {value === undefined ? null : <Text style={[rowStyles.value, rowStyles[tone]]}>{value}</Text>}
  </Pressable>
);

type InputRowProps = {
  label: string;
  subtitle?: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  onBlur?: () => void;
};

export const InputRow = ({ label, subtitle, value, onChangeText, placeholder, keyboardType, autoCapitalize, onBlur }: InputRowProps) => {
  const reveal = useKeyboardReveal();
  return (
    <View style={rowStyles.row}>
      <RowLabel label={label} {...(subtitle === undefined ? {} : { subtitle })} />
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
        style={rowStyles.input}
      />
    </View>
  );
};

const rowStyles = StyleSheet.create({
  groupBlock: { gap: 6 },
  groupTitle: { fontFamily: FONTS.medium, fontSize: 13, color: COLORS.muted, paddingHorizontal: 4 },
  groupHighlighted: { backgroundColor: COLORS.accentSoft, borderColor: COLORS.accentSoft },
  group: { backgroundColor: COLORS.card, borderRadius: 16, borderWidth: 1, borderColor: COLORS.softLine, paddingHorizontal: 14 },
  separator: { height: StyleSheet.hairlineWidth, backgroundColor: COLORS.line },
  footnote: { fontFamily: FONTS.regular, fontSize: 12, lineHeight: 16, color: COLORS.muted, paddingHorizontal: 4 },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  labelBlock: { flexShrink: 1, gap: 1 },
  label: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.ink },
  subtitle: { fontFamily: FONTS.regular, fontSize: 12, lineHeight: 16, color: COLORS.muted },
  value: { marginLeft: 'auto', flexShrink: 0, fontFamily: FONTS.regular, fontSize: 16 },
  muted: { color: COLORS.muted },
  accent: { color: COLORS.accent, fontFamily: FONTS.medium },
  ink: { color: COLORS.ink },
  input: { flex: 1, minWidth: 90, textAlign: 'right', fontFamily: FONTS.regular, fontSize: 16, color: COLORS.ink, paddingVertical: 4 },
});
