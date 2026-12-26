import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import type { Chart } from '../chart';
import { BORDER, CHART_WIDTH, FILL, INK, RIDER_SIZE, SECONDARY, SEPARATOR } from '../constants';

type ChartViewProps = { chart: Chart; height: number; showPeak: boolean; rider?: ReactNode };

export const ChartView = ({ chart, height, showPeak, rider }: ChartViewProps) => (
  <View style={{ width: CHART_WIDTH, height }}>
    <Svg width={CHART_WIDTH} height={height} style={StyleSheet.absoluteFill}>
      {chart.area ? <Path d={chart.area} fill={FILL} /> : null}
      {chart.guides.map((guide) => <Line key={guide.label} x1={0} x2={CHART_WIDTH} y1={guide.y} y2={guide.y} stroke={guide.color ?? BORDER} strokeWidth={guide.color ? 1.5 : 1} strokeDasharray="4 4" />)}
      <Path d={chart.line} fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
      {showPeak ? <Circle cx={chart.peakX} cy={chart.peakY} r={5} fill="#FFFFFF" stroke={INK} strokeWidth={2.5} /> : null}
      <Line x1={0} x2={CHART_WIDTH} y1={height - 0.5} y2={height - 0.5} stroke={SEPARATOR} />
    </Svg>
    {chart.guides.map((guide) => (
      <Text key={guide.label} style={[styles.guideLabel, { top: guide.y - 9, color: guide.color ?? SECONDARY }]}>{guide.label}</Text>
    ))}
    {rider ? <View style={{ position: 'absolute', left: chart.lastX - RIDER_SIZE / 2, top: chart.lastY - RIDER_SIZE - 4 }}>{rider}</View> : null}
  </View>
);

const styles = StyleSheet.create({
  guideLabel: { position: 'absolute', right: 0, fontSize: 13, lineHeight: 16, backgroundColor: '#FFFFFF', paddingLeft: 6 },
});
