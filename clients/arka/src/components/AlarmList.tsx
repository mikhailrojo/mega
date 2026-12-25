import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { Alarm } from 'react-native-ios-alarmkit';
import { formatAlarmTime, formatWeekdays } from '../alarms/alarm-format';
import type { AlarmLabels } from '../alarms/alarm-labels';
import type { AlarmSound } from '../sounds/alarm-sound';
import { getSoundGradient, getWaveformBars } from '../tracks/track-visuals';
import { COLORS, FONTS } from '../constants';
import { useStrings } from '../settings/SettingsProvider';

type AlarmListProps = {
  alarms: Alarm[];
  alarmLabels: AlarmLabels;
  sounds: AlarmSound[];
  onCancel: (alarm: Alarm) => void;
};

export const AlarmList = ({ alarms, alarmLabels, sounds, onCancel }: AlarmListProps) => {
  const strings = useStrings();
  return (
  <View style={styles.list}>
    {alarms.length === 0 && <Text style={styles.empty}>{strings.noAlarms}</Text>}
    {alarms.map((alarm) => {
      const alarmSound = sounds.find((sound) => sound.title === alarmLabels[alarm.id]);
      return (
      <View key={alarm.id} style={styles.row}>
        <LinearGradient
          colors={alarmSound ? getSoundGradient(alarmSound.soundId, alarmSound.isOwn) : [COLORS.glass, COLORS.glass]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.chip}
        >
          {getWaveformBars(alarmSound?.soundId ?? alarm.id, CHIP_BAR_COUNT).map((barHeight, barIndex) => (
            <View key={barIndex} style={[styles.chipBar, { height: barHeight * CHIP_WAVEFORM_HEIGHT }]} />
          ))}
        </LinearGradient>
        <View style={styles.info}>
          <Text style={styles.time}>
            {alarm.schedule?.type === 'relative' ? formatAlarmTime(alarm.schedule) : '--:--'}
          </Text>
          <Text style={styles.meta}>
            {alarmLabels[alarm.id] ?? strings.unknownTrack} ·{' '}
            {alarm.schedule?.type === 'relative' ? formatWeekdays(alarm.schedule.weekdays ?? [], strings) : ''}
          </Text>
        </View>
        <Pressable style={styles.cancel} onPress={() => onCancel(alarm)} accessibilityLabel={strings.removeAlarm}>
          <Text style={styles.cancelLabel}>{strings.remove}</Text>
        </Pressable>
      </View>
      );
    })}
  </View>
  );
};

const CHIP_BAR_COUNT = 5;
const CHIP_WAVEFORM_HEIGHT = 22;

const styles = StyleSheet.create({
  list: { gap: 10 },
  empty: { color: COLORS.muted, fontSize: 15 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    borderRadius: 22,
    paddingVertical: 14,
    paddingHorizontal: 18,
  },
  chip: {
    width: 48,
    height: 48,
    borderRadius: 16,
    marginRight: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  chipBar: { width: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.9)' },
  info: { flex: 1, gap: 2 },
  time: { color: COLORS.ink, fontFamily: FONTS.heading, fontSize: 26 },
  meta: { color: COLORS.muted, fontSize: 14 },
  cancel: { minHeight: 44, justifyContent: 'center', paddingLeft: 12 },
  cancelLabel: { color: COLORS.danger, fontSize: 15, fontWeight: '600' },
});
