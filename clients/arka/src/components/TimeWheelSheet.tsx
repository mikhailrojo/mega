import { useMemo } from 'react';
import { Modal, Pressable, StyleSheet, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { DatePicker, Host } from '@expo/ui/swift-ui';
import { datePickerStyle, labelsHidden } from '@expo/ui/swift-ui/modifiers';
import { getAlarmTimeDate } from '../alarms/alarm-format';
import type { AlarmTime } from '../alarms/alarm-format';
import { COLORS, FONTS } from '../constants';
import { useStrings } from '../settings/SettingsProvider';

type TimeWheelSheetProps = {
  isVisible: boolean;
  time: AlarmTime;
  onChange: (time: AlarmTime) => void;
  onClose: () => void;
};

const WHEEL_HEIGHT = 200;
const CARD_GRADIENT: [string, string] = ['#1B1F4D', '#0E1238'];

export const TimeWheelSheet = ({ isVisible, time, onChange, onClose }: TimeWheelSheetProps) => {
  const strings = useStrings();
  const selection = useMemo(() => getAlarmTimeDate({ hour: time.hour, minute: time.minute }, new Date()), [time.hour, time.minute]);
  return (
    <Modal visible={isVisible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={strings.close}>
        <Pressable onPress={() => undefined}>
          <LinearGradient colors={CARD_GRADIENT} style={styles.card}>
            <Text style={styles.title} accessibilityRole="header">
              {strings.alarmTime}
            </Text>
            <Host colorScheme="dark" alignment="center" style={styles.wheel}>
              <DatePicker
                title={strings.alarmTime}
                selection={selection}
                displayedComponents={['hourAndMinute']}
                onDateChange={(date) => onChange({ hour: date.getHours(), minute: date.getMinutes() })}
                modifiers={[datePickerStyle('wheel'), labelsHidden()]}
              />
            </Host>
            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              style={({ pressed }) => [styles.doneButton, pressed && styles.donePressed]}
            >
              <Text style={styles.doneLabel}>{strings.close}</Text>
            </Pressable>
          </LinearGradient>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(4,6,20,0.6)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: {
    width: 320,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    padding: 20,
    gap: 8,
    alignItems: 'center',
  },
  title: { color: COLORS.warm, fontFamily: FONTS.heading, fontSize: 17 },
  wheel: { height: WHEEL_HEIGHT, width: '100%' },
  doneButton: {
    alignSelf: 'stretch',
    minHeight: 52,
    borderRadius: 26,
    backgroundColor: COLORS.warm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  donePressed: { transform: [{ scale: 0.98 }] },
  doneLabel: { color: COLORS.background, fontFamily: FONTS.heading, fontSize: 17 },
});
