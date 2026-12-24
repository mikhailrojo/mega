import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';
import type { ForecastNight } from '../api/forecast';
import { COLORS, FONTS } from '../constants/theme';
import { PERCENT } from '../constants/forecast';
import {
  ARCH_VIEW_HEIGHT,
  ARCH_VIEW_WIDTH,
  getAreaPath,
  getCurvePath,
  getCurvePoints,
  getLabelPosition,
  getMoonPath,
} from '../forecast/arch-geometry';
import { formatWeekday } from '../forecast/format';
import { getPeakIndex } from '../forecast/verdict';
import { useI18n } from '../i18n/i18n-context';

type ArchWindowProps = {
  nights: ForecastNight[];
  width?: number;
};

const AnimatedPath = Animated.createAnimatedComponent(Path);

const DEFAULT_WIDTH = 260;
const ASPECT = ARCH_VIEW_HEIGHT / ARCH_VIEW_WIDTH;
const BOTTOM_RADIUS = 30;
const DASH_LENGTH = 900;
const DRAW_DURATION_MS = 2400;
const DRAW_EASING = Easing.bezier(0.23, 1, 0.32, 1);
const HALO_SCALE = 1.7;
const HALO_BREATH_MS = 5000;
const HALO_MIN_OPACITY = 0.75;
const QUIET_HALO_OPACITY = 0.35;
const HALO_MAX_OPACITY = 0.55;
const HALO_BASE_OPACITY = 0.15;
const HALO_EDGE_OPACITY = 0.12;
const MOON_CENTER = { x: 172, y: 60 };
const MOON_RADIUS = 11;
const PEAK_DOT_RADIUS = 5;
const LABEL_FONT_SIZE = 11;
const TREES_PATH =
  'M0 290 L0 268 L10 250 L20 268 L28 256 L38 274 L48 252 L60 276 L72 260 L86 278 L120 278 L132 258 L144 276 L156 252 L168 274 L178 262 L190 276 L200 254 L212 272 L230 264 L230 290 Z';
const STARS = [
  { x: 40, y: 34, r: 1.1 },
  { x: 92, y: 22, r: 0.8 },
  { x: 132, y: 46, r: 0.9 },
  { x: 200, y: 98, r: 0.7 },
  { x: 62, y: 80, r: 0.7 },
  { x: 118, y: 104, r: 0.6 },
  { x: 24, y: 128, r: 0.8 },
  { x: 206, y: 140, r: 0.9 },
  { x: 150, y: 16, r: 0.6 },
];

const useReduceMotion = (): boolean => {
  const [isReduced, setIsReduced] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setIsReduced);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setIsReduced);
    return () => subscription.remove();
  }, []);
  return isReduced;
};

const useDrawOffset = (curvePath: string, isReduced: boolean): Animated.Value => {
  const [offset] = useState(() => new Animated.Value(DASH_LENGTH));
  useEffect(() => {
    if (isReduced) {
      offset.setValue(0);
      return undefined;
    }
    offset.setValue(DASH_LENGTH);
    const animation = Animated.timing(offset, { toValue: 0, duration: DRAW_DURATION_MS, easing: DRAW_EASING, useNativeDriver: false });
    animation.start();
    return () => animation.stop();
  }, [curvePath, isReduced, offset]);
  return offset;
};

const useHaloOpacity = (isReduced: boolean): Animated.Value => {
  const [opacity] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (isReduced) {
      opacity.setValue(1);
      return undefined;
    }
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: HALO_MIN_OPACITY, duration: HALO_BREATH_MS, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: HALO_BREATH_MS, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [isReduced, opacity]);
  return opacity;
};

export const ArchWindow = ({ nights, width = DEFAULT_WIDTH }: ArchWindowProps) => {
  const { strings, locale } = useI18n();
  const isReduced = useReduceMotion();
  const points = getCurvePoints(nights.map((night) => night.chance));
  const curvePath = getCurvePath(points);
  const drawOffset = useDrawOffset(curvePath, isReduced);
  const haloOpacity = useHaloOpacity(isReduced);
  const peakIndex = getPeakIndex(nights);
  const peakPoint = peakIndex === null ? undefined : points.at(peakIndex);
  const peakNight = peakIndex === null ? undefined : nights.at(peakIndex);
  const labelText = peakIndex === 0 ? strings.tonightLabel : peakNight ? formatWeekday(peakNight.date, 'short', locale).toLocaleUpperCase() : '';
  const labelPosition = peakPoint ? getLabelPosition(peakPoint, labelText) : undefined;
  const isQuiet = peakIndex === null;
  const bestChance = nights.reduce((best, night) => Math.max(best, night.chance), 0);
  const tonight = nights.at(0);
  const height = Math.round(width * ASPECT);
  const haloWidth = width * HALO_SCALE;
  const haloHeight = height * HALO_SCALE;
  return (
    <View style={{ width, height }} pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants">
      <Animated.View
        style={[
          styles.halo,
          { width: haloWidth, height: haloHeight, left: (width - haloWidth) / 2, top: (height - haloHeight) / 2, opacity: haloOpacity },
        ]}
      >
        <Svg width={haloWidth} height={haloHeight}>
          <Defs>
            <RadialGradient id="halo" cx="50%" cy="50%" r="50%">
              <Stop offset="0.35" stopColor={isQuiet ? COLORS.quietDot : COLORS.auroraMint} stopOpacity={isQuiet ? QUIET_HALO_OPACITY : Math.min(HALO_MAX_OPACITY, HALO_BASE_OPACITY + bestChance / (2 * PERCENT))} />
              <Stop offset="0.7" stopColor={isQuiet ? COLORS.quietDot : COLORS.auroraLilac} stopOpacity={HALO_EDGE_OPACITY} />
              <Stop offset="1" stopColor={COLORS.ground} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width={haloWidth} height={haloHeight} fill="url(#halo)" />
        </Svg>
      </Animated.View>
      <View style={[styles.archShadow, { width, height, borderTopLeftRadius: width / 2, borderTopRightRadius: width / 2 }]}>
      <View style={[styles.arch, { width, height, borderTopLeftRadius: width / 2, borderTopRightRadius: width / 2 }]}>
        <Svg width={width} height={height} viewBox={`0 0 ${ARCH_VIEW_WIDTH} ${ARCH_VIEW_HEIGHT}`}>
          <Defs>
            <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={COLORS.skyTop} />
              <Stop offset="0.55" stopColor={COLORS.skyMiddle} />
              <Stop offset="0.85" stopColor={COLORS.skyLow} />
              <Stop offset="1" stopColor={COLORS.skyHorizon} />
            </LinearGradient>
            <LinearGradient id="stroke" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={COLORS.auroraMint} />
              <Stop offset="0.5" stopColor={COLORS.auroraBlue} />
              <Stop offset="1" stopColor={COLORS.auroraLilac} />
            </LinearGradient>
            <LinearGradient id="glow" x1="0" y1="1" x2="0" y2="0">
              <Stop offset="0" stopColor={COLORS.auroraMint} stopOpacity={0} />
              <Stop offset="0.55" stopColor={COLORS.auroraMint} stopOpacity={0.35} />
              <Stop offset="1" stopColor={COLORS.auroraLilac} stopOpacity={0.5} />
            </LinearGradient>
          </Defs>
          <Rect width={ARCH_VIEW_WIDTH} height={ARCH_VIEW_HEIGHT} fill="url(#sky)" />
          {STARS.map((star) => (
            <Circle key={`${star.x}-${star.y}`} cx={star.x} cy={star.y} r={star.r} fill={COLORS.star} fillOpacity={0.85} />
          ))}
          {tonight && Number.isFinite(tonight.moonPhase) && (
            <>
              <Circle cx={MOON_CENTER.x} cy={MOON_CENTER.y} r={MOON_RADIUS} fill={COLORS.moon} fillOpacity={0.12} />
              <Path d={getMoonPath(tonight.moonPhase, MOON_CENTER.x, MOON_CENTER.y, MOON_RADIUS)} fill={COLORS.moon} />
            </>
          )}
          {!isQuiet && <Path d={getAreaPath(curvePath)} fill="url(#glow)" />}
          <AnimatedPath
            d={curvePath}
            fill="none"
            stroke={isQuiet ? COLORS.quietLine : 'url(#stroke)'}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeDasharray={DASH_LENGTH}
            strokeDashoffset={drawOffset}
          />
          <Path d={TREES_PATH} fill={COLORS.trees} />
          {peakPoint && labelPosition && (
            <>
              <Circle cx={peakPoint.x} cy={peakPoint.y} r={PEAK_DOT_RADIUS} fill={COLORS.skyTop} stroke={COLORS.star} strokeWidth={1.5} />
              <SvgText
                x={labelPosition.x}
                y={labelPosition.y}
                textAnchor="middle"
                fontFamily={FONTS.bodyMedium}
                fontSize={LABEL_FONT_SIZE}
                letterSpacing={1}
                fill={COLORS.star}
              >
                {labelText}
              </SvgText>
            </>
          )}
        </Svg>
      </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  halo: { position: 'absolute' },
  arch: {
    overflow: 'hidden',
    borderBottomLeftRadius: BOTTOM_RADIUS,
    borderBottomRightRadius: BOTTOM_RADIUS,
    borderCurve: 'continuous',
  },
  archShadow: {
    backgroundColor: COLORS.skyTop,
    borderBottomLeftRadius: BOTTOM_RADIUS,
    borderBottomRightRadius: BOTTOM_RADIUS,
    borderCurve: 'continuous',
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 24 },
  },
});
