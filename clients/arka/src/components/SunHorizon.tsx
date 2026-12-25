import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, RadialGradient, Rect, Stop } from 'react-native-svg';
import { COLORS } from '../constants';
import { getGlowOpacity } from '../sky/sky-palette';

type SunHorizonProps = {
  elevation: number;
  dayShare: number;
};

const HEIGHT = 190;
const HORIZON_Y = 144;
const SUN_RADIUS = 52;
const SUN_TRAVEL = 84;
const GLOW_RADIUS = 140;
const REFLECTION_WIDTHS = [0.36, 0.22, 0.12];
const REFLECTION_GAP = 14;
const REFLECTION_HEIGHT = 5;

export const SunHorizon = ({ elevation, dayShare }: SunHorizonProps) => {
  const { width } = useWindowDimensions();
  const sunX = width * dayShare;
  const sunY = HORIZON_Y - elevation * SUN_TRAVEL;
  const glowRadius = Math.max(SUN_RADIUS, Math.min(GLOW_RADIUS, sunY));
  const reflectionOpacity = Math.max(0, 0.6 - Math.abs(elevation));
  return (
    <View style={styles.wrapper} pointerEvents="none">
      <Svg width={width} height={HEIGHT}>
        <Defs>
          <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={COLORS.warm} stopOpacity={0.55} />
            <Stop offset="1" stopColor={COLORS.warm} stopOpacity={0} />
          </RadialGradient>
          <ClipPath id="sky">
            <Rect x={0} y={0} width={width} height={HORIZON_Y} />
          </ClipPath>
        </Defs>
        <G clipPath="url(#sky)" opacity={getGlowOpacity(elevation)}>
          <Circle cx={sunX} cy={sunY} r={glowRadius} fill="url(#glow)" />
          <Circle cx={sunX} cy={sunY} r={SUN_RADIUS} fill={COLORS.warm} />
        </G>
        <Rect x={0} y={HORIZON_Y} width={width} height={HEIGHT - HORIZON_Y} fill={COLORS.background} />
        {REFLECTION_WIDTHS.map((widthShare, reflectionIndex) => (
          <Rect
            key={widthShare}
            x={sunX - (width * widthShare) / 2}
            y={HORIZON_Y + REFLECTION_GAP * (reflectionIndex + 1) - REFLECTION_HEIGHT}
            width={width * widthShare}
            height={REFLECTION_HEIGHT}
            rx={REFLECTION_HEIGHT / 2}
            fill={COLORS.warm}
            opacity={reflectionOpacity / (reflectionIndex + 1)}
          />
        ))}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { height: HEIGHT },
});
