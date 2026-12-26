import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { DatePicker, Host } from '@expo/ui/swift-ui';
import { datePickerStyle, labelsHidden } from '@expo/ui/swift-ui/modifiers';
import { getAlarmTimeDate } from '../alarms/alarm-format';
import type { AlarmTime } from '../alarms/alarm-format';

export type TimeWheelProps = {
  title: string;
  time: AlarmTime;
  onChange: (time: AlarmTime) => void;
};

const WHEEL_HEIGHT = 200;

export const TimeWheel = ({ title, time, onChange }: TimeWheelProps) => {
  const selection = useMemo(() => getAlarmTimeDate({ hour: time.hour, minute: time.minute }, new Date()), [time.hour, time.minute]);
  return (
    <Host colorScheme="dark" alignment="center" style={styles.wheel}>
      <DatePicker
        title={title}
        selection={selection}
        displayedComponents={['hourAndMinute']}
        onDateChange={(date) => onChange({ hour: date.getHours(), minute: date.getMinutes() })}
        modifiers={[datePickerStyle('wheel'), labelsHidden()]}
      />
    </Host>
  );
};

const styles = StyleSheet.create({
  wheel: { height: WHEEL_HEIGHT, width: '100%' },
});
