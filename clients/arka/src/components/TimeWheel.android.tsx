import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { DateTimePicker, Host } from '@expo/ui/jetpack-compose';
import { getAlarmTimeDate } from '../alarms/alarm-format';
import type { TimeWheelProps } from './TimeWheel';

export const TimeWheel = ({ time, onChange }: TimeWheelProps) => {
  const [initialDate] = useState(() => getAlarmTimeDate({ hour: time.hour, minute: time.minute }, new Date()).toISOString());
  return (
    <Host colorScheme="dark" matchContents={{ vertical: true }} style={styles.wheel}>
      <DateTimePicker
        initialDate={initialDate}
        displayedComponents="hourAndMinute"
        variant="picker"
        is24Hour
        onDateSelected={(date) => {
          if (date !== null) {
            onChange({ hour: date.getHours(), minute: date.getMinutes() });
          }
        }}
      />
    </Host>
  );
};

const styles = StyleSheet.create({
  wheel: { width: '100%' },
});
