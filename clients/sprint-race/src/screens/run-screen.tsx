import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { Avatar, getAnimal } from '../animals';
import { useBeep } from '../beep';
import { MilestoneIcon } from '../components/milestone-icon';
import { BORDER, CHART_MAX_SPEED, COUNTDOWN_STEPS, FILL, INK, RIDER_SIZE } from '../constants';
import { formatSeconds, formatSpeed } from '../format';
import { useStrings } from '../i18n/strings-context';
import type { Look } from '../looks';
import { MILESTONES, getLastPassedMilestone, getNextMilestone } from '../milestones';
import type { MilestoneId } from '../milestones';
import { layout, typography } from '../styles';
import { PrimaryButton } from '../ui';

const GAUGE_SIZE = 340;
const GAUGE_CENTER = GAUGE_SIZE / 2;
const GAUGE_RADIUS = 126;
const ICON_RADIUS = 156;
const ICON_SIZE = 26;
const GAUGE_CIRCLE = 2 * Math.PI * GAUGE_RADIUS;
const GAUGE_ARC = GAUGE_CIRCLE * 0.75;
const GAUGE_START_DEGREES = 135;
const GAUGE_SWEEP_DEGREES = 270;
const COUNTDOWN_SIZE = 260;
const COUNTDOWN_RADIUS = 122;
const COUNTDOWN_CIRCLE = 2 * Math.PI * COUNTDOWN_RADIUS;
const GAUGE_MILESTONES = MILESTONES.filter((milestone) => milestone.speed <= CHART_MAX_SPEED);
const ICON_SPEED_NUDGE: Partial<Record<MilestoneId, number>> = { mouse: -0.6, chicken: 0.6 };

const getGaugePoint = (speed: number, radius: number) => {
  const radians = ((GAUGE_START_DEGREES + GAUGE_SWEEP_DEGREES * Math.min(speed / CHART_MAX_SPEED, 1)) * Math.PI) / 180;
  return { x: GAUGE_CENTER + radius * Math.cos(radians), y: GAUGE_CENTER + radius * Math.sin(radians) };
};

const PhoneIcon = () => (
  <Svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <Rect x={7} y={2} width={10} height={20} rx={2.5} />
    <Path d="M11 18h2" />
  </Svg>
);

type CountdownScreenProps = { index: number; best: number | null; animalId: string; look: Look; onCancel: () => void };

export const CountdownScreen = ({ index, best, animalId, look, onCancel }: CountdownScreenProps) => {
  const insets = useSafeAreaInsets();
  const { strings } = useStrings();
  const isLast = index >= COUNTDOWN_STEPS.length;
  const progress = Math.min((index + 1) / (COUNTDOWN_STEPS.length + 1), 1);
  return (
    <View style={[layout.screen, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 12, paddingHorizontal: 20, alignItems: 'center' }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 40, paddingLeft: 6, paddingRight: 14, borderRadius: 20, backgroundColor: FILL }}>
        <Avatar animal={getAnimal(animalId)} look={look} size={28} />
        <Text style={[typography.secondary, { color: INK }]}>{best === null ? strings.firstRunChip : strings.soloChip(formatSpeed(best, strings))}</Text>
      </View>
      <View style={[layout.center, { flex: 1, gap: 18 }]}>
        <Text style={typography.body}>{isLast ? strings.go : strings.getReady}</Text>
        <View style={[layout.center, { width: COUNTDOWN_SIZE, height: COUNTDOWN_SIZE }]}>
          <Svg width={COUNTDOWN_SIZE} height={COUNTDOWN_SIZE} style={StyleSheet.absoluteFill}>
            <G rotation={-90} origin={COUNTDOWN_SIZE / 2 + ',' + COUNTDOWN_SIZE / 2}>
              <Circle cx={COUNTDOWN_SIZE / 2} cy={COUNTDOWN_SIZE / 2} r={COUNTDOWN_RADIUS} fill="none" stroke={FILL} strokeWidth={8} />
              <Circle cx={COUNTDOWN_SIZE / 2} cy={COUNTDOWN_SIZE / 2} r={COUNTDOWN_RADIUS} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeDasharray={COUNTDOWN_CIRCLE * progress + ' ' + COUNTDOWN_CIRCLE} />
            </G>
          </Svg>
          <Text style={[typography.thinNumber, { fontSize: isLast ? 72 : 160 }]}>{isLast ? strings.goWord : COUNTDOWN_STEPS.at(index)}</Text>
        </View>
      </View>
      <View style={{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: FILL, borderRadius: 16, borderCurve: 'continuous', paddingVertical: 14, paddingHorizontal: 16, marginBottom: 12 }}>
        <PhoneIcon />
        <Text style={[typography.secondary, { flex: 1, color: '#3A3A3C' }]}>{strings.runTip}</Text>
      </View>
      <Pressable onPress={onCancel} style={{ alignSelf: 'stretch', height: 56, borderRadius: 16, borderWidth: 1, borderColor: BORDER, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={typography.body}>{strings.cancel}</Text>
      </Pressable>
    </View>
  );
};

type RunScreenProps = { speed: number; top: number; elapsed: number; animalId: string; look: Look; onFinish: () => void };

export const RunScreen = ({ speed, top, elapsed, animalId, look, onFinish }: RunScreenProps) => {
  const insets = useSafeAreaInsets();
  const { strings } = useStrings();
  const beep = useBeep();
  const passed = getLastPassedMilestone(top);
  const next = getNextMilestone(top);
  const lastBeepedId = useRef<string | null>(null);

  useEffect(() => {
    if (!passed || passed.id === lastBeepedId.current) {
      return;
    }
    lastBeepedId.current = passed.id;
    beep();
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [passed, beep]);

  const ratio = Math.min(speed / CHART_MAX_SPEED, 1);
  const topRatio = Math.min(top / CHART_MAX_SPEED, 1);
  const rider = getGaugePoint(speed, GAUGE_RADIUS);
  const nextPoint = next && next.speed <= CHART_MAX_SPEED ? getGaugePoint(next.speed, GAUGE_RADIUS) : null;

  return (
    <View style={[layout.screen, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 12, paddingHorizontal: 20, alignItems: 'center' }]}>
      <View style={layout.rowBetween}>
        <Text style={[typography.bodyStrong, { fontSize: 20 }]}>{speed < 2 ? strings.go : strings.faster}</Text>
        <Text style={typography.secondary}>{formatSeconds(elapsed, strings)}</Text>
      </View>
      <View style={[layout.center, { flex: 1, gap: 18 }]}>
        <View style={{ width: GAUGE_SIZE, height: GAUGE_SIZE }}>
          <Svg width={GAUGE_SIZE} height={GAUGE_SIZE} style={StyleSheet.absoluteFill}>
            <G rotation={GAUGE_START_DEGREES} origin={GAUGE_CENTER + ',' + GAUGE_CENTER}>
              <Circle cx={GAUGE_CENTER} cy={GAUGE_CENTER} r={GAUGE_RADIUS} fill="none" stroke={FILL} strokeWidth={10} strokeLinecap="round" strokeDasharray={GAUGE_ARC + ' ' + GAUGE_CIRCLE} />
              <Circle cx={GAUGE_CENTER} cy={GAUGE_CENTER} r={GAUGE_RADIUS} fill="none" stroke={BORDER} strokeWidth={10} strokeLinecap="round" strokeDasharray={GAUGE_ARC * topRatio + ' ' + GAUGE_CIRCLE} />
              <Circle cx={GAUGE_CENTER} cy={GAUGE_CENTER} r={GAUGE_RADIUS} fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" strokeDasharray={GAUGE_ARC * ratio + ' ' + GAUGE_CIRCLE} />
            </G>
            {nextPoint ? <Circle cx={nextPoint.x} cy={nextPoint.y} r={9} fill="#FFFFFF" stroke={BORDER} strokeWidth={4} /> : null}
          </Svg>
          {GAUGE_MILESTONES.map((milestone) => {
            const point = getGaugePoint(milestone.speed + (ICON_SPEED_NUDGE[milestone.id] ?? 0), ICON_RADIUS);
            return (
              <View key={milestone.id} style={{ position: 'absolute', left: point.x - ICON_SIZE / 2, top: point.y - ICON_SIZE / 2 }}>
                <MilestoneIcon id={milestone.id} size={ICON_SIZE} locked={milestone.speed > top} />
              </View>
            );
          })}
          <View style={{ position: 'absolute', left: rider.x - RIDER_SIZE / 2, top: rider.y - RIDER_SIZE / 2, borderRadius: RIDER_SIZE / 2 + 3, borderWidth: 3, borderColor: '#FFFFFF', margin: -3 }}>
            <Avatar animal={getAnimal(animalId)} look={look} size={RIDER_SIZE} />
          </View>
          <View style={[StyleSheet.absoluteFill, layout.center]}>
            <Text style={[typography.thinNumber, { fontSize: 100 }]}>{formatSpeed(speed, strings)}</Text>
            <Text style={typography.unit}>{strings.kmh}</Text>
          </View>
        </View>
        <View style={[layout.center, { gap: 6, minHeight: 52 }]}>
          <Text style={[typography.bodyStrong, { fontSize: 22, textAlign: 'center' }]}>{next ? strings.nextLine(next.id, formatSpeed(next.speed - top, strings)) : strings.allAnimals}</Text>
          <Text style={typography.secondary}>{passed ? `${strings.maximum(formatSpeed(top, strings))} · ${strings.fasterThanPlain(passed.id).toLowerCase()}` : strings.maximum(formatSpeed(top, strings))}</Text>
        </View>
      </View>
      <View style={{ alignSelf: 'stretch' }}><PrimaryButton label={strings.finish} onPress={onFinish} outline /></View>
    </View>
  );
};
