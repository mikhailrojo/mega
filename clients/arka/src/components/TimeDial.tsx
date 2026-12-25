import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { DatePicker, Host } from '@expo/ui/swift-ui';
import { datePickerStyle, labelsHidden } from '@expo/ui/swift-ui/modifiers';
import type { AlarmTime } from '../alarms/alarm-format';
import { getAlarmTimeDate } from '../alarms/alarm-format';
import { useStrings } from '../settings/SettingsProvider';

type TimeDialProps = {
  time: AlarmTime;
  onChange: (time: AlarmTime) => void;
};

const WHEEL_HEIGHT = 216;

export const TimeDial = ({ time, onChange }: TimeDialProps) => {
  const strings = useStrings();
  const selection = useMemo(() => getAlarmTimeDate({ hour: time.hour, minute: time.minute }, new Date()), [time.hour, time.minute]);
  return (
    <Host colorScheme="dark" alignment="center" style={styles.wheel}>
      <DatePicker
        title={strings.alarmTime}
        selection={selection}
        displayedComponents={['hourAndMinute']}
        onDateChange={(date) => onChange({ hour: date.getHours(), minute: date.getMinutes() })}
        modifiers={[datePickerStyle('wheel'), labelsHidden()]}
      />
    </Host>
  );
};

const styles = StyleSheet.create({
  wheel: { height: WHEEL_HEIGHT, alignSelf: 'center', width: '100%' },
});
