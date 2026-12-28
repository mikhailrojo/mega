import { useState } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { COLORS, FONTS } from '../theme';
import { getRouteSketch, type TripPoints } from '../trips/map-camera';
import { useTripRoute } from './use-trip-route';

const MAP_HEIGHT = 220;
const SKETCH_PADDING = 44;
const GRID_STEP = 36;
const POINT_RADIUS = 7;
const CURVE_LIFT = 0.18;

export const TripMap = ({ trip, tripStartedAt }: { trip: TripPoints; tripStartedAt: number }) => {
  const [width, setWidth] = useState(0);
  const { route, hasRoute } = useTripRoute(trip, tripStartedAt);
  const sketch = getRouteSketch(route, { width, height: MAP_HEIGHT, padding: SKETCH_PADDING });
  const start = sketch.at(0) ?? { x: 0, y: 0 };
  const end = sketch.at(-1) ?? start;
  const control = {
    x: (start.x + end.x) / 2 - (end.y - start.y) * CURVE_LIFT,
    y: (start.y + end.y) / 2 + (end.x - start.x) * CURVE_LIFT,
  };
  const routePath = hasRoute
    ? sketch.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ')
    : `M ${start.x} ${start.y} Q ${control.x} ${control.y} ${end.x} ${end.y}`;
  const verticalLines = Array.from({ length: Math.ceil(width / GRID_STEP) }, (_, index) => index * GRID_STEP);
  const horizontalLines = Array.from({ length: Math.ceil(MAP_HEIGHT / GRID_STEP) }, (_, index) => index * GRID_STEP);
  return (
    <View style={mapStyles.frame} onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 ? (
        <Svg width={width} height={MAP_HEIGHT}>
          {verticalLines.map((x) => (
            <Line key={`v${x}`} x1={x} y1={0} x2={x} y2={MAP_HEIGHT} stroke={COLORS.white} strokeWidth={2} />
          ))}
          {horizontalLines.map((y) => (
            <Line key={`h${y}`} x1={0} y1={y} x2={width} y2={y} stroke={COLORS.white} strokeWidth={2} />
          ))}
          <Path
            d={routePath}
            stroke={COLORS.accent}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <Circle cx={start.x} cy={start.y} r={POINT_RADIUS} fill={COLORS.ground} />
          <Circle cx={end.x} cy={end.y} r={POINT_RADIUS} fill={COLORS.accent} stroke={COLORS.white} strokeWidth={2} />
        </Svg>
      ) : null}
      <View style={mapStyles.labels}>
        <Text style={mapStyles.label} numberOfLines={1}>{trip.startLabel}</Text>
        <Text style={mapStyles.label} numberOfLines={1}>{trip.endLabel}</Text>
      </View>
    </View>
  );
};

const mapStyles = StyleSheet.create({
  frame: { height: MAP_HEIGHT, borderRadius: 18, overflow: 'hidden', backgroundColor: COLORS.chip },
  labels: { position: 'absolute', left: 12, right: 12, bottom: 10, flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  label: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.muted, flexShrink: 1 },
});
