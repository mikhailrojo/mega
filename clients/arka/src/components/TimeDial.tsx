import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatAlarmTime, getShiftedTime, getStepMinuteDelta } from '../alarms/alarm-format';
import type { AlarmTime } from '../alarms/alarm-format';
import { COLORS, FONTS, MINUTE_STEP } from '../constants';
import { useStrings } from '../settings/SettingsProvider';

type TimeDialProps = {
  time: AlarmTime;
  onChange: (time: AlarmTime) => void;
  onOpenWheel: () => void;
};

export const TimeDial = ({ time, onChange, onOpenWheel }: TimeDialProps) => {
  const strings = useStrings();
  return (
    <View
      style={styles.dial}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={strings.alarmTime}
      accessibilityValue={{ text: formatAlarmTime(time) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event) => onChange(getShiftedTime(time, getStepMinuteDelta(event.nativeEvent.actionName, MINUTE_STEP)))}
    >
      <Pressable onPress={onOpenWheel} style={({ pressed }) => [styles.timeButton, pressed && styles.timePressed]}>
        <Text style={styles.time}>{formatAlarmTime(time)}</Text>
      </Pressable>
      <Text style={styles.hint}>{strings.dialHint}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  dial: { alignItems: 'center', paddingTop: 20 },
  timeButton: { paddingHorizontal: 16, borderRadius: 24 },
  timePressed: { backgroundColor: COLORS.glass },
  time: {
    color: COLORS.ink,
    fontFamily: FONTS.display,
    fontSize: 76,
    letterSpacing: -2,
    fontVariant: ['tabular-nums'],
    textShadowColor: 'rgba(0,0,0,0.25)',
    textShadowRadius: 16,
  },
  hint: { color: COLORS.muted, fontSize: 13, marginTop: 2 },
});
