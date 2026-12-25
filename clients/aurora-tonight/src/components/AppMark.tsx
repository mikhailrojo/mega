import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { COLORS } from '../constants/theme';

type AppMarkProps = {
  size: number;
};

const VIEW_SIZE = 180;
const CORNER_SHARE = 0.23;
const CURVE_PATH = 'M0 120 L24 120 C 42 120, 42 66, 60 66 C 80 66, 80 106, 100 106 C 120 106, 120 92, 140 92 L180 92';
const MOON_PATH = 'M136 26 A11 11 0 1 1 136 48 A8 11 0 0 0 136 26 Z';
const TREES_PATH = 'M0 180 L0 152 L12 136 L22 152 L32 144 L44 160 L58 146 L74 162 L92 150 L106 158 L120 140 L134 156 L148 146 L162 158 L172 142 L180 150 L180 180 Z';

export const AppMark = ({ size }: AppMarkProps) => (
  <View style={{ width: size, height: size, borderRadius: size * CORNER_SHARE, borderCurve: 'continuous', overflow: 'hidden' }}>
    <Svg width={size} height={size} viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}>
      <Defs>
        <LinearGradient id="markSky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={COLORS.skyTop} />
          <Stop offset="0.55" stopColor={COLORS.skyMiddle} />
          <Stop offset="0.85" stopColor={COLORS.skyLow} />
          <Stop offset="1" stopColor={COLORS.skyHorizon} />
        </LinearGradient>
        <LinearGradient id="markStroke" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={COLORS.auroraMint} />
          <Stop offset="0.5" stopColor={COLORS.auroraBlue} />
          <Stop offset="1" stopColor={COLORS.auroraLilac} />
        </LinearGradient>
        <LinearGradient id="markGlow" x1="0" y1="1" x2="0" y2="0">
          <Stop offset="0" stopColor={COLORS.auroraMint} stopOpacity={0} />
          <Stop offset="1" stopColor={COLORS.auroraMint} stopOpacity={0.55} />
        </LinearGradient>
      </Defs>
      <Rect width={VIEW_SIZE} height={VIEW_SIZE} fill="url(#markSky)" />
      <Path d={MOON_PATH} fill={COLORS.moon} />
      <Path d={`${CURVE_PATH} L180 152 L0 152 Z`} fill="url(#markGlow)" />
      <Path d={CURVE_PATH} fill="none" stroke="url(#markStroke)" strokeWidth={6} strokeLinecap="round" />
      <Path d={TREES_PATH} fill={COLORS.trees} />
    </Svg>
  </View>
);
