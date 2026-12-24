import { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { GestureResponderEvent } from 'react-native';
import * as Haptics from 'expo-haptics';
import { formatAlarmTime, getShiftedTime } from '../alarms/alarm-format';
import type { AlarmTime } from '../alarms/alarm-format';
import { COLORS, FONTS, MINUTE_STEP } from '../constants';
import { useStrings } from '../settings/SettingsProvider';

type TimeDialProps = {
  time: AlarmTime;
  onChange: (time: AlarmTime) => void;
};

const DRAG_STEP_PIXELS = 12;

const setChangedTime = (onChange: (time: AlarmTime) => void, nextTime: AlarmTime) => {
  onChange(nextTime);
  void Haptics.selectionAsync();
};

type DragState = { startPageY: number; startTime: AlarmTime; steps: number };

export const TimeDial = ({ time, onChange }: TimeDialProps) => {
  const strings = useStrings();
  const dragStateRef = useRef<DragState | null>(null);

  const handleDragStart = (event: GestureResponderEvent) => {
    dragStateRef.current = { startPageY: event.nativeEvent.pageY, startTime: time, steps: 0 };
  };

  const handleDragMove = (event: GestureResponderEvent) => {
    const dragState = dragStateRef.current;
    if (!dragState) {
      return;
    }
    const dragSteps = Math.round((dragState.startPageY - event.nativeEvent.pageY) / DRAG_STEP_PIXELS);
    if (dragSteps !== dragState.steps) {
      dragStateRef.current = { ...dragState, steps: dragSteps };
      setChangedTime(onChange, getShiftedTime(dragState.startTime, dragSteps * MINUTE_STEP));
    }
  };

  const setShiftedTime = (minuteDelta: number) =>
    setChangedTime(onChange, getShiftedTime(time, minuteDelta));

  return (
    <View
      style={styles.dial}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={strings.dialLabel(formatAlarmTime(time))}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event) =>
        setShiftedTime(event.nativeEvent.actionName === 'increment' ? MINUTE_STEP : -MINUTE_STEP)
      }
      onStartShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={handleDragStart}
      onResponderMove={handleDragMove}
    >
      <Pressable style={styles.chevron} onPress={() => setShiftedTime(MINUTE_STEP)} accessibilityLabel={strings.plusMinutes(MINUTE_STEP)}>
        <Text style={styles.chevronLabel}>︿</Text>
      </Pressable>
      <Text style={styles.time}>{formatAlarmTime(time)}</Text>
      <Pressable style={styles.chevron} onPress={() => setShiftedTime(-MINUTE_STEP)} accessibilityLabel={strings.minusMinutes(MINUTE_STEP)}>
        <Text style={styles.chevronLabel}>﹀</Text>
      </Pressable>
      <Text style={styles.hint}>{strings.dialHint}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  dial: { alignItems: 'center', paddingVertical: 8 },
  time: {
    color: COLORS.ink,
    fontFamily: FONTS.display,
    fontSize: 76,
    letterSpacing: -2,
    fontVariant: ['tabular-nums'],
    textShadowColor: 'rgba(0,0,0,0.25)',
    textShadowRadius: 16,
  },
  chevron: { width: 64, height: 44, alignItems: 'center', justifyContent: 'center' },
  chevronLabel: { color: COLORS.muted, fontSize: 22 },
  hint: { color: COLORS.muted, fontSize: 13, marginTop: 2 },
});
