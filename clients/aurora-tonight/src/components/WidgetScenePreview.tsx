import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, FeGaussianBlur, Filter, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { COLORS, FONTS } from '../constants/theme';
import { MoonShape } from './MoonShape';
import type { AuroraWidgetProps } from '../widgets/AuroraWidget';
import {
  GROUND_HEIGHT,
  MEDIUM_TREES_COUNT,
  MEDIUM_RAYS_START,
  MEDIUM_WIDGET_SIZE,
  RAY_BLUR,
  RAY_BOTTOM,
  RAY_ROTATION,
  RAY_SPACING,
  RAY_WIDTH,
  SMALL_RAYS_COUNT,
  SMALL_TREES_COUNT,
  SMALL_WIDGET_SIZE,
  STAR_POINTS,
  TREE_SCALE,
  TREE_SIZES,
  TREE_SPACING,
} from '../widgets/widget-scene';

export type WidgetPreviewSize = 'small' | 'medium';

type WidgetScenePreviewProps = {
  widget: AuroraWidgetProps;
  size: WidgetPreviewSize;
  width: number;
};

type SceneProps = {
  widget: AuroraWidgetProps;
  isSmall: boolean;
  sceneWidth: number;
  sceneHeight: number;
};

const CORNER_RADIUS = 22;
const STAR_RADIUS = 1;
const STAR_OPACITY = 0.8;
const MOON_RADIUS = 8;
const MOON_INSET = 24;
const HALF_DIAGONAL = Math.SQRT1_2;
const MUTED_TEXT = '#B7C4CD';
const SKY_COLORS = ['#070C1A', '#152645', '#2B3B5E'];
const MEDIUM_TEXT_WIDTH = 150;
const WEEK_DOT_BOX = 14;
const SMALL_DOT_BOX = 8;
const SMALL_DOT_DIVIDER = 3;
const HALF = 2;

const getTreesPath = (treeSizes: number[], sceneWidth: number, sceneHeight: number): string => {
  const rowWidth = treeSizes.reduce((total, size) => total + size, 0) + TREE_SPACING * (treeSizes.length - 1);
  const rowStart = (sceneWidth - rowWidth) / HALF;
  return treeSizes.reduce(
    (accumulated, size) => {
      const centerX = accumulated.left + size / HALF;
      const halfWidth = HALF_DIAGONAL * size * TREE_SCALE.x;
      const height = HALF_DIAGONAL * size * TREE_SCALE.y;
      return {
        left: accumulated.left + size + TREE_SPACING,
        path: `${accumulated.path}M${centerX - halfWidth} ${sceneHeight} L${centerX} ${sceneHeight - height} L${centerX + halfWidth} ${sceneHeight} Z `,
      };
    },
    { left: rowStart, path: '' },
  ).path;
};

const Scene = ({ widget, isSmall, sceneWidth, sceneHeight }: SceneProps) => {
  const rays = isSmall ? widget.rayHeights.slice(0, SMALL_RAYS_COUNT) : widget.rayHeights;
  const raysWidth = rays.length * (RAY_WIDTH + RAY_SPACING) - RAY_SPACING;
  const raysStart = isSmall ? (sceneWidth - raysWidth) / HALF : MEDIUM_RAYS_START;
  const raysBottom = sceneHeight - RAY_BOTTOM;
  const moonCenter = { x: sceneWidth - MOON_INSET, y: MOON_INSET };
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${sceneWidth} ${sceneHeight}`} style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="widgetSky" x1="0" y1="0" x2="0" y2="1">
          {SKY_COLORS.map((color, index) => (
            <Stop key={color} offset={index / (SKY_COLORS.length - 1)} stopColor={color} />
          ))}
        </LinearGradient>
        <LinearGradient id="widgetRay" x1="0" y1="1" x2="0" y2="0">
          <Stop offset="0" stopColor={COLORS.auroraMint} stopOpacity={0} />
          <Stop offset="0.33" stopColor={COLORS.auroraMint} stopOpacity={0.95} />
          <Stop offset="0.66" stopColor={COLORS.auroraBlue} stopOpacity={0.5} />
          <Stop offset="1" stopColor={COLORS.auroraLilac} stopOpacity={0} />
        </LinearGradient>
        <Filter id="widgetBlur" x="-50%" y="-20%" width="200%" height="140%">
          <FeGaussianBlur stdDeviation={RAY_BLUR} />
        </Filter>
      </Defs>
      <Rect width={sceneWidth} height={sceneHeight} fill="url(#widgetSky)" />
      {STAR_POINTS.map((star) => (
        <Circle key={`${star.x}-${star.y}`} cx={star.x} cy={star.y} r={STAR_RADIUS} fill={COLORS.star} fillOpacity={STAR_OPACITY} />
      ))}
      <G
        rotation={RAY_ROTATION}
        origin={`${raysStart + raysWidth / HALF}, ${raysBottom}`}
        opacity={widget.auroraOpacity}
        filter="url(#widgetBlur)"
      >
        {rays.map((height, index) => (
          <Rect
            key={`${index}-${height}`}
            x={raysStart + index * (RAY_WIDTH + RAY_SPACING)}
            y={raysBottom - height}
            width={RAY_WIDTH}
            height={height}
            fill="url(#widgetRay)"
          />
        ))}
      </G>
      <MoonShape clipId={`widgetMoon-${isSmall ? 'small' : 'medium'}`} centerX={moonCenter.x} centerY={moonCenter.y} radius={MOON_RADIUS} phase={widget.moonPhase} />
      <Path d={getTreesPath(TREE_SIZES.slice(0, isSmall ? SMALL_TREES_COUNT : MEDIUM_TREES_COUNT), sceneWidth, sceneHeight)} fill={COLORS.trees} />
      <Rect y={sceneHeight - GROUND_HEIGHT} width={sceneWidth} height={GROUND_HEIGHT} fill={COLORS.trees} />
    </Svg>
  );
};

export const WidgetScenePreview = ({ widget, size, width }: WidgetScenePreviewProps) => {
  const isSmall = size === 'small';
  const baseSize = isSmall ? SMALL_WIDGET_SIZE : MEDIUM_WIDGET_SIZE;
  const scale = width / baseSize.width;
  const scaled = (value: number): number => value * scale;
  return (
    <View
      style={[styles.widget, { width, height: scaled(baseSize.height), borderRadius: scaled(CORNER_RADIUS) }]}
      accessible
      accessibilityLabel={`${widget.place}. ${widget.title}`}
    >
      <Scene widget={widget} isSmall={isSmall} sceneWidth={baseSize.width} sceneHeight={baseSize.height} />
      {isSmall ? (
        <View style={[styles.content, { paddingTop: scaled(14), paddingHorizontal: scaled(14), paddingBottom: scaled(10) }]}>
          <Text numberOfLines={1} style={[styles.place, { fontSize: scaled(12), marginRight: scaled(26), marginTop: scaled(2) }]}>
            {widget.place}
          </Text>
          <View style={styles.spacer} />
          <Text style={[styles.smallPercent, { fontSize: scaled(32), lineHeight: scaled(36) }]}>{widget.bestPercent}</Text>
          <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.title, { fontSize: scaled(12) }]}>
            {widget.title}
          </Text>
          <View style={[styles.smallWeek, { gap: scaled(5), marginTop: scaled(4) }]}>
            {widget.nights.map((night) => (
              <View key={night.day} style={[styles.dotBox, { width: scaled(SMALL_DOT_BOX), height: scaled(SMALL_DOT_BOX) }]}>
                <View
                  style={{
                    width: scaled(night.dotSize / SMALL_DOT_DIVIDER),
                    height: scaled(night.dotSize / SMALL_DOT_DIVIDER),
                    borderRadius: scaled(night.dotSize / SMALL_DOT_DIVIDER / HALF),
                    backgroundColor: night.dotColor,
                  }}
                />
              </View>
            ))}
          </View>
        </View>
      ) : (
        <View style={[styles.content, styles.mediumRow, { paddingTop: scaled(14), paddingLeft: scaled(16), paddingRight: scaled(14), paddingBottom: scaled(8) }]}>
          <View style={[styles.mediumText, { width: scaled(MEDIUM_TEXT_WIDTH), gap: scaled(2) }]}>
            <Text numberOfLines={1} style={[styles.place, { fontSize: scaled(12) }]}>
              {widget.place}
            </Text>
            <Text style={[styles.percent, { fontSize: scaled(40), lineHeight: scaled(44) }]}>{widget.bestPercent}</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.title, { fontSize: scaled(13) }]}>
              {widget.title}
            </Text>
            <Text numberOfLines={2} style={[styles.subtitle, { fontSize: scaled(12), lineHeight: scaled(15) }]}>
              {widget.subtitle}
            </Text>
          </View>
          <View style={[styles.week, { gap: scaled(6) }]}>
            {widget.nights.map((night) => (
              <View key={night.day} style={[styles.night, { gap: scaled(4) }]}>
                <View style={[styles.dotBox, { width: scaled(WEEK_DOT_BOX), height: scaled(WEEK_DOT_BOX) }]}>
                  <View
                    style={{
                      width: scaled(night.dotSize / HALF),
                      height: scaled(night.dotSize / HALF),
                      borderRadius: scaled(night.dotSize / HALF / HALF),
                      backgroundColor: night.dotColor,
                    }}
                  />
                </View>
                <Text style={[styles.place, { fontSize: scaled(9) }]}>{night.day}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  widget: { overflow: 'hidden', borderCurve: 'continuous', backgroundColor: COLORS.skyTop },
  content: { flex: 1 },
  spacer: { flex: 1 },
  smallWeek: { flexDirection: 'row' },
  mediumRow: { flexDirection: 'row', justifyContent: 'space-between' },
  mediumText: { alignItems: 'flex-start' },
  place: { fontFamily: FONTS.bodyMedium, color: MUTED_TEXT },
  subtitle: { fontFamily: FONTS.body, color: MUTED_TEXT },
  percent: { fontFamily: FONTS.display, color: COLORS.auroraMint },
  smallPercent: { fontFamily: FONTS.display, color: COLORS.star },
  title: { fontFamily: FONTS.bodySemiBold, color: COLORS.star },
  week: { flexDirection: 'row', alignSelf: 'flex-end' },
  night: { alignItems: 'center' },
  dotBox: { alignItems: 'center', justifyContent: 'center' },
});
