import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import type { Weekday } from 'react-native-ios-alarmkit';
import { formatWeekdays, getToggledWeekdays } from '../alarms/alarm-format';
import { COLORS, WEEKDAY_OPTIONS } from '../constants';

type WeekdayPickerProps = {
  weekdays: Weekday[];
  onChange: (weekdays: Weekday[]) => void;
};

export const WeekdayPicker = ({ weekdays, onChange }: WeekdayPickerProps) => (
  <View style={styles.wrapper}>
    <View style={styles.row}>
      {WEEKDAY_OPTIONS.map((option) => {
        const isSelected = weekdays.includes(option.weekday);
        return (
          <Pressable
            key={option.weekday}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isSelected }}
            style={[styles.day, isSelected && styles.daySelected]}
            onPress={() => {
              void Haptics.selectionAsync();
              onChange(getToggledWeekdays(weekdays, option.weekday));
            }}
          >
            <Text style={[styles.dayLabel, isSelected && styles.dayLabelSelected]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
    <Text style={styles.summary}>{formatWeekdays(weekdays)}</Text>
  </View>
);

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', gap: 8 },
  row: { flexDirection: 'row', gap: 6, justifyContent: 'center', flexWrap: 'wrap' },
  day: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  daySelected: { backgroundColor: COLORS.warm, borderColor: COLORS.warm },
  dayLabel: { color: COLORS.ink, fontSize: 14, fontWeight: '600' },
  dayLabelSelected: { color: COLORS.background },
  summary: { color: COLORS.muted, fontSize: 13 },
});
