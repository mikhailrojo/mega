import { StyleSheet, Text } from 'react-native';
import { COLORS, FONTS } from '../constants/theme';

export const SectionTitle = ({ children }: { children: string }) => <Text style={styles.title}>{children}</Text>;

const styles = StyleSheet.create({
  title: { fontFamily: FONTS.bodySemiBold, fontSize: 14, color: COLORS.ink },
});
