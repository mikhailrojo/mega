import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { COLORS, FONTS } from '../constants/theme';

type ScreenHeaderProps = {
  title: string;
  onClose?: () => void;
  onBack?: () => void;
  closeLabel: string;
  backLabel: string;
};

const ICON_SIZE = 20;

export const ScreenHeader = ({ title, onClose, onBack, closeLabel, backLabel }: ScreenHeaderProps) => (
  <View style={styles.header}>
    {onBack && (
      <Pressable accessibilityRole="button" accessibilityLabel={backLabel} onPress={onBack} style={styles.back}>
        <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke={COLORS.ink} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M15 18l-6-6 6-6" />
        </Svg>
      </Pressable>
    )}
    <Text style={styles.title} accessibilityRole="header">
      {title}
    </Text>
    {onClose && (
      <Pressable accessibilityRole="button" accessibilityLabel={closeLabel} onPress={onClose} style={styles.close}>
        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={COLORS.ink} strokeWidth={1.6} strokeLinecap="round">
          <Path d="M6 6l12 12M18 6L6 18" />
        </Svg>
      </Pressable>
    )}
  </View>
);

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  back: { width: 44, height: 44, marginLeft: -12, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontFamily: FONTS.display, fontSize: 40, color: COLORS.ink },
  close: { width: 44, height: 44, marginRight: -12, alignItems: 'center', justifyContent: 'center' },
});
