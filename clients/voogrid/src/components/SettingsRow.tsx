import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { COLORS, FONTS } from '../constants/theme';

type SettingsRowProps = {
  label: string;
  leading?: ReactNode;
  trailing?: string;
  isSelected?: boolean;
  onPress?: () => void;
};

export const SettingsRow = ({ label, leading, trailing, isSelected = false, onPress }: SettingsRowProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ selected: isSelected }}
    disabled={!onPress}
    onPress={onPress}
    style={styles.row}
  >
    {leading}
    <Text style={styles.label}>{label}</Text>
    <View style={styles.trailing}>
      {trailing !== undefined && <Text style={styles.trailingText}>{trailing}</Text>}
      {isSelected && (
        <Svg width={18} height={18} viewBox="0 0 24 24" accessibilityElementsHidden>
          <Path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke={COLORS.home} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      )}
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 52,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.hairline,
  },
  label: { fontFamily: FONTS.body, fontSize: 16, color: COLORS.ink },
  trailing: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 8 },
  trailingText: { fontFamily: FONTS.body, fontSize: 14, color: COLORS.muted },
});
