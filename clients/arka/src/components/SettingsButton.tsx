import { Pressable, StyleSheet } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { COLORS } from '../constants';

type SettingsButtonProps = {
  label: string;
  onPress: () => void;
};

const ICON_SIZE = 22;
const SLIDERS = [
  { y: 6, knobX: 15 },
  { y: 11, knobX: 7 },
  { y: 16, knobX: 13 },
];

export const SettingsButton = ({ label, onPress }: SettingsButtonProps) => (
  <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.button}>
    <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 22 22">
      {SLIDERS.map((slider) => (
        <Line key={slider.y} x1={3} y1={slider.y} x2={19} y2={slider.y} stroke={COLORS.ink} strokeWidth={1.8} strokeLinecap="round" />
      ))}
      {SLIDERS.map((slider) => (
        <Circle key={`knob-${slider.y}`} cx={slider.knobX} cy={slider.y} r={2.6} fill={COLORS.warm} />
      ))}
    </Svg>
  </Pressable>
);

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
