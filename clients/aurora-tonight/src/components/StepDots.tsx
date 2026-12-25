import { StyleSheet, View } from 'react-native';
import { COLORS } from '../constants/theme';

type StepDotsProps = {
  count: number;
  activeIndex: number;
};

export const StepDots = ({ count, activeIndex }: StepDotsProps) => (
  <View style={styles.row} accessible accessibilityLabel={`Step ${activeIndex + 1} of ${count}`}>
    {Array.from({ length: count }, (_, index) => (
      <View key={index} style={[styles.dot, index === activeIndex && styles.dotActive]} />
    ))}
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.quietDot },
  dotActive: { width: 18, backgroundColor: COLORS.ink },
});
