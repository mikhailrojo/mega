import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { COLORS, FONTS } from '../constants/theme';

type ListRowProps = {
  label: string;
  value?: string;
  onPress: () => void;
  trailing?: ReactNode;
};

type ToggleProps = {
  isOn: boolean;
};

type SectionProps = {
  title: string;
  children: ReactNode;
};

const ICON_SIZE = 14;
const TOGGLE_WIDTH = 46;
const TOGGLE_HEIGHT = 28;
const KNOB_SIZE = 22;
const KNOB_INSET = 3;

export const Chevron = () => (
  <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke={COLORS.faint} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M9 6l6 6-6 6" />
  </Svg>
);

export const Check = () => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={COLORS.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M5 12l5 5 9-10" />
  </Svg>
);

export const Toggle = ({ isOn }: ToggleProps) => (
  <View style={[styles.toggle, { backgroundColor: isOn ? COLORS.ink : COLORS.toggleOff }]}>
    <View style={[styles.knob, { left: isOn ? TOGGLE_WIDTH - KNOB_SIZE - KNOB_INSET : KNOB_INSET }]} />
  </View>
);

export const ListRow = ({ label, value, onPress, trailing }: ListRowProps) => (
  <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
    <Text style={styles.label}>{label}</Text>
    <View style={styles.trailing}>
      {value !== undefined && <Text style={styles.value}>{value}</Text>}
      {trailing ?? <Chevron />}
    </View>
  </Pressable>
);

export const ListSection = ({ title, children }: SectionProps) => (
  <View>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

const styles = StyleSheet.create({
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: COLORS.hairline },
  pressed: { opacity: 0.6 },
  label: { fontFamily: FONTS.body, fontSize: 17, color: COLORS.ink },
  trailing: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  value: { fontFamily: FONTS.body, fontSize: 16, color: COLORS.faint },
  sectionTitle: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.faint, paddingBottom: 4 },
  toggle: { width: TOGGLE_WIDTH, height: TOGGLE_HEIGHT, borderRadius: TOGGLE_HEIGHT / 2 },
  knob: { position: 'absolute', top: KNOB_INSET, width: KNOB_SIZE, height: KNOB_SIZE, borderRadius: KNOB_SIZE / 2, backgroundColor: COLORS.white },
});
