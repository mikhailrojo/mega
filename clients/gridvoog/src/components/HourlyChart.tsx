import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polygon, Polyline } from 'react-native-svg';
import { COLORS, FONTS } from '../constants/theme';
import { useStrings } from '../settings/SettingsProvider';
import { getChartX, getChartY, getGapAreaPoints, getNiceMax, getPolylinePoints } from '../charts/line-chart';
import { formatCents } from '../format/format';
import { useContentWidth } from '../hooks/use-content-width';

const CHART_HEIGHT = 104;
const CHART_TOP_PADDING = 6;
const SCALE_STEP_EUR_MWH = 50;
const AXIS_LABEL_STEP = 6;
const DAY_END_LABEL = '24';

type HourlyChartProps = {
  home: number[];
  neighbour: number[];
  hours: string[];
  initialHourIndex: number;
};

export const HourlyChart = ({ home, neighbour, hours, initialHourIndex }: HourlyChartProps) => {
  const strings = useStrings();
  const width = useContentWidth();
  const [selectedHourIndex, setSelectedHourIndex] = useState(initialHourIndex);
  const box = {
    width,
    height: CHART_HEIGHT - CHART_TOP_PADDING,
    top: CHART_TOP_PADDING,
    maxValue: getNiceMax([...home, ...neighbour], SCALE_STEP_EUR_MWH),
  };
  const cursorX = getChartX(selectedHourIndex, home.length, width);
  const homeValue = home.at(selectedHourIndex) ?? 0;
  const neighbourValue = neighbour.at(selectedHourIndex) ?? 0;
  const axisLabels = [...hours.filter((_, index) => index % AXIS_LABEL_STEP === 0).map((hour) => hour.slice(0, 2)), DAY_END_LABEL];
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{strings.byHour}</Text>
        <Text style={styles.readout}>
          {`${hours.at(selectedHourIndex) ?? ''}   EE ${formatCents(homeValue)}  ·  FI ${formatCents(neighbourValue)}`}
        </Text>
      </View>
      <View style={styles.plot}>
        {width > 0 && (
          <Svg width={width} height={CHART_HEIGHT}>
            <Line x1={0} y1={CHART_HEIGHT - 0.5} x2={width} y2={CHART_HEIGHT - 0.5} stroke={COLORS.hairline} strokeWidth={1} />
            <Polygon points={getGapAreaPoints(home, neighbour, box)} fill={COLORS.home} fillOpacity={0.1} />
            <Polyline points={getPolylinePoints(neighbour, box)} fill="none" stroke={COLORS.neighbour} strokeWidth={2} strokeLinejoin="round" />
            <Polyline points={getPolylinePoints(home, box)} fill="none" stroke={COLORS.home} strokeWidth={2} strokeLinejoin="round" />
            <Line x1={cursorX} y1={0} x2={cursorX} y2={CHART_HEIGHT} stroke="#B9B6AE" strokeWidth={1} />
            <Circle cx={cursorX} cy={getChartY(homeValue, box)} r={5} fill={COLORS.home} stroke={COLORS.white} strokeWidth={2} />
            <Circle cx={cursorX} cy={getChartY(neighbourValue, box)} r={5} fill={COLORS.neighbour} stroke={COLORS.white} strokeWidth={2} />
          </Svg>
        )}
        <View style={styles.touchLayer}>
          {home.map((_, index) => (
            <Pressable
              key={hours.at(index) ?? index}
              accessibilityLabel={hours.at(index)}
              onPressIn={() => setSelectedHourIndex(index)}
              style={styles.touchColumn}
            />
          ))}
        </View>
      </View>
      <View style={styles.axis}>
        {axisLabels.map((label) => (
          <Text key={label} style={styles.axisLabel}>
            {label}
          </Text>
        ))}
      </View>
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: COLORS.home }]} />
          <Text style={styles.legendText}>{strings.countries.EE}</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: COLORS.neighbour }]} />
          <Text style={styles.legendText}>{strings.countries.FI}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 10 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  title: { fontFamily: FONTS.bodySemiBold, fontSize: 14, color: COLORS.ink },
  readout: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.muted },
  plot: { height: CHART_HEIGHT },
  touchLayer: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, flexDirection: 'row' },
  touchColumn: { flex: 1 },
  axis: { flexDirection: 'row', justifyContent: 'space-between' },
  axisLabel: { fontFamily: FONTS.body, fontSize: 11, color: COLORS.muted },
  legend: { flexDirection: 'row', gap: 16 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.muted },
});
