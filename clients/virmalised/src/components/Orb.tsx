import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { COLORS } from '../constants/theme';

type OrbProps = {
  size: number;
  isQuiet?: boolean;
  isBreathing?: boolean;
};

const BREATH_DURATION_MS = 6000;
const BREATH_MIN_SCALE = 0.94;
const BREATH_MAX_SCALE = 1.04;

const useBreathScale = (isBreathing: boolean): Animated.Value => {
  const [scale] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (!isBreathing) {
      return undefined;
    }
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: BREATH_MAX_SCALE, duration: BREATH_DURATION_MS, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(scale, { toValue: BREATH_MIN_SCALE, duration: BREATH_DURATION_MS, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    const startUnlessReduced = (isReduceMotionEnabled: boolean): undefined => {
      if (isReduceMotionEnabled) {
        animation.stop();
        scale.setValue(1);
      } else {
        animation.start();
      }
      return undefined;
    };
    AccessibilityInfo.isReduceMotionEnabled().then(startUnlessReduced);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', startUnlessReduced);
    return () => {
      animation.stop();
      subscription.remove();
    };
  }, [isBreathing, scale]);
  return scale;
};

export const Orb = ({ size, isQuiet = false, isBreathing = false }: OrbProps) => {
  const scale = useBreathScale(isBreathing && !isQuiet);
  const gradientId = isQuiet ? 'orbQuiet' : 'orbAurora';
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" style={{ width: size, height: size }}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="orbAurora" cx="42%" cy="40%" r="58%">
              <Stop offset="0" stopColor={COLORS.orbCore} />
              <Stop offset="0.3" stopColor={COLORS.orbMint} />
              <Stop offset="0.58" stopColor={COLORS.orbBlue} />
              <Stop offset="0.8" stopColor={COLORS.orbLilac} stopOpacity={0.7} />
              <Stop offset="1" stopColor={COLORS.ground} stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id="orbQuiet" cx="44%" cy="42%" r="56%">
              <Stop offset="0" stopColor={COLORS.orbQuietCore} />
              <Stop offset="0.6" stopColor={COLORS.orbQuietEdge} />
              <Stop offset="1" stopColor={COLORS.ground} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={50} cy={50} r={50} fill={`url(#${gradientId})`} />
        </Svg>
      </Animated.View>
    </View>
  );
};
