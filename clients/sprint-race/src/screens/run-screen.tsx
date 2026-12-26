import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, G } from 'react-native-svg';

import { Avatar, getAnimal } from '../animals';
import { useBeep } from '../beep';
import { ACCENT, BORDER, CHART_MAX_SPEED, COUNTDOWN_STEPS, FILL, INK, RIDER_SIZE } from '../constants';
import { formatSeconds, formatSpeed } from '../format';
import { useStrings } from '../i18n/strings-context';
import { getLastPassedMilestone, getNextMilestone } from '../milestones';
import type { Milestone } from '../milestones';
import { layout, typography } from '../styles';
import { PrimaryButton } from '../ui';

const GAUGE_SIZE = 300;
const GAUGE_RADIUS = 130;
const GAUGE_CIRCLE = 2 * Math.PI * GAUGE_RADIUS;
const GAUGE_ARC = GAUGE_CIRCLE * 0.75;
const GAUGE_START_DEGREES = 135;
const GAUGE_SWEEP_DEGREES = 270;
const TARGET_DOT_RADIUS = 9;

const getGaugePoint = (speed: number) => {
  const radians = ((GAUGE_START_DEGREES + GAUGE_SWEEP_DEGREES * Math.min(speed / CHART_MAX_SPEED, 1)) * Math.PI) / 180;
  const center = GAUGE_SIZE / 2;
  return { x: center + GAUGE_RADIUS * Math.cos(radians), y: center + GAUGE_RADIUS * Math.sin(radians) };
};

type CountdownScreenProps = { index: number; onCancel: () => void };

export const CountdownScreen = ({ index, onCancel }: CountdownScreenProps) => {
  const insets = useSafeAreaInsets();
  const { strings } = useStrings();
  const isLast = index >= COUNTDOWN_STEPS.length;
  return (
    <View style={[layout.screen, layout.center, { paddingTop: insets.top, paddingBottom: insets.bottom, gap: 12 }]}>
      <Text style={typography.secondary}>{isLast ? strings.go : strings.getReady}</Text>
      <Text style={[typography.thinNumber, { fontSize: isLast ? 88 : 160 }]}>{isLast ? strings.goWord : COUNTDOWN_STEPS.at(index)}</Text>
      <Pressable onPress={onCancel} style={{ height: 44, justifyContent: 'center', marginTop: 24 }}><Text style={typography.secondary}>{strings.cancel}</Text></Pressable>
    </View>
  );
};

type RunScreenProps = { speed: number; top: number; elapsed: number; animalId: string; target: Milestone | undefined; onFinish: () => void };

export const RunScreen = ({ speed, top, elapsed, animalId, target, onFinish }: RunScreenProps) => {
  const insets = useSafeAreaInsets();
  const { strings } = useStrings();
  const beep = useBeep();
  const hasBeeped = useRef(false);
  const marker = target ?? getNextMilestone(top);
  const passed = getLastPassedMilestone(top);
  const targetReached = target !== undefined && top >= target.speed;

  useEffect(() => {
    if (!targetReached || hasBeeped.current) {
      return;
    }
    hasBeeped.current = true;
    beep();
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [targetReached, beep]);

  const ratio = Math.min(speed / CHART_MAX_SPEED, 1);
  const topRatio = Math.min(top / CHART_MAX_SPEED, 1);
  const rider = getGaugePoint(speed);
  const markerPoint = marker ? getGaugePoint(marker.speed) : null;
  const center = GAUGE_SIZE / 2;
  const statusLine = target
    ? targetReached ? strings.fasterThan(target.id) : strings.untilNext(target.id, formatSpeed(target.speed - top, strings))
    : passed ? strings.fasterThan(passed.id) : '';

  return (
    <View style={[layout.screen, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 12, paddingHorizontal: 20, alignItems: 'center' }]}>
      <View style={layout.rowBetween}>
        <Text style={typography.bodyStrong}>{speed < 2 ? strings.go : strings.faster}</Text>
        <Text style={typography.secondary}>{formatSeconds(elapsed, strings)}</Text>
      </View>
      <View style={[layout.center, { flex: 1, gap: 22 }]}>
        <View style={{ width: GAUGE_SIZE, height: GAUGE_SIZE }}>
          <Svg width={GAUGE_SIZE} height={GAUGE_SIZE} style={StyleSheet.absoluteFill}>
            <G rotation={GAUGE_START_DEGREES} origin={center + ',' + center}>
              <Circle cx={center} cy={center} r={GAUGE_RADIUS} fill="none" stroke={FILL} strokeWidth={6} strokeLinecap="round" strokeDasharray={GAUGE_ARC + ' ' + GAUGE_CIRCLE} />
              <Circle cx={center} cy={center} r={GAUGE_RADIUS} fill="none" stroke={BORDER} strokeWidth={6} strokeLinecap="round" strokeDasharray={GAUGE_ARC * topRatio + ' ' + GAUGE_CIRCLE} />
              <Circle cx={center} cy={center} r={GAUGE_RADIUS} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeDasharray={GAUGE_ARC * ratio + ' ' + GAUGE_CIRCLE} />
            </G>
            {markerPoint ? <Circle cx={markerPoint.x} cy={markerPoint.y} r={TARGET_DOT_RADIUS} fill="#FFFFFF" stroke={target ? ACCENT : BORDER} strokeWidth={4} /> : null}
          </Svg>
          {markerPoint && marker ? (
            <Text style={[styles.markerLabel, { left: markerPoint.x + 14, top: markerPoint.y - 10, color: target ? ACCENT : '#6E6E73' }]}>{strings.milestoneName(marker.id).toLowerCase()}</Text>
          ) : null}
          <View style={{ position: 'absolute', left: rider.x - RIDER_SIZE / 2, top: rider.y - RIDER_SIZE / 2 }}>
            <Avatar animal={getAnimal(animalId)} size={RIDER_SIZE} />
          </View>
          <View style={[StyleSheet.absoluteFill, layout.center]}>
            <Text style={[typography.thinNumber, { fontSize: 96 }]}>{formatSpeed(speed, strings)}</Text>
            <Text style={typography.unit}>{strings.kmh}</Text>
          </View>
        </View>
        <View style={[layout.center, { gap: 6, minHeight: 52 }]}>
          <Text style={[typography.bodyStrong, { fontSize: 20, color: targetReached ? ACCENT : INK }]}>{statusLine}</Text>
          <Text style={typography.secondary}>{strings.maximum(formatSpeed(top, strings))}</Text>
        </View>
      </View>
      <View style={{ alignSelf: 'stretch' }}><PrimaryButton label={strings.finish} onPress={onFinish} outline /></View>
    </View>
  );
};

const styles = StyleSheet.create({
  markerLabel: { position: 'absolute', fontSize: 13, fontWeight: '600' },
});
