import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Alarm } from 'react-native-ios-alarmkit';
import { formatAlarmTime, formatWeekdays } from '../alarms/alarm-format';
import type { AlarmLabels } from '../alarms/alarm-labels';
import { COLORS, FONTS } from '../constants';
import { useStrings } from '../settings/SettingsProvider';

type AlarmListProps = {
  alarms: Alarm[];
  alarmLabels: AlarmLabels;
  onCancel: (alarm: Alarm) => void;
};

export const AlarmList = ({ alarms, alarmLabels, onCancel }: AlarmListProps) => {
  const strings = useStrings();
  return (
  <View style={styles.list}>
    {alarms.length === 0 && <Text style={styles.empty}>{strings.noAlarms}</Text>}
    {alarms.map((alarm) => (
      <View key={alarm.id} style={styles.row}>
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
    ))}
  </View>
  );
};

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
  info: { flex: 1, gap: 2 },
  time: { color: COLORS.ink, fontFamily: FONTS.heading, fontSize: 26 },
  meta: { color: COLORS.muted, fontSize: 14 },
  cancel: { minHeight: 44, justifyContent: 'center', paddingLeft: 12 },
  cancelLabel: { color: COLORS.danger, fontSize: 15, fontWeight: '600' },
});
