import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getRenamedTitle, MAX_TITLE_LENGTH } from '../sounds/alarm-sound';
import type { AlarmSound } from '../sounds/alarm-sound';
import { COLORS, FONTS } from '../constants';
import { useStrings } from '../settings/SettingsProvider';

type RenameSoundSheetProps = {
  sound: AlarmSound;
  onSave: (title: string) => void;
  onClose: () => void;
};

const CARD_GRADIENT: [string, string] = ['#1B1F4D', '#0E1238'];

export const RenameSoundSheet = ({ sound, onSave, onClose }: RenameSoundSheetProps) => {
  const strings = useStrings();
  const [title, setTitle] = useState(sound.title);
  const renamedTitle = getRenamedTitle(title);

  const handleSave = () => {
    if (renamedTitle) {
      onSave(renamedTitle);
    }
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={strings.cancel}>
        <View onStartShouldSetResponder={() => true}>
          <LinearGradient colors={CARD_GRADIENT} style={styles.card}>
            <Text style={styles.title} accessibilityRole="header">
              {strings.renameSoundTitle}
            </Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              onSubmitEditing={handleSave}
              autoFocus
              selectTextOnFocus
              maxLength={MAX_TITLE_LENGTH}
              returnKeyType="done"
              accessibilityLabel={strings.renameSoundTitle}
              placeholderTextColor={COLORS.muted}
              style={styles.input}
            />
            <View style={styles.buttons}>
              <Pressable
                accessibilityRole="button"
                onPress={onClose}
                style={({ pressed }) => [styles.button, styles.cancelButton, pressed && styles.buttonPressed]}
              >
                <Text style={styles.cancelLabel}>{strings.cancel}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: !renamedTitle }}
                disabled={!renamedTitle}
                onPress={handleSave}
                style={({ pressed }) => [
                  styles.button,
                  styles.saveButton,
                  !renamedTitle && styles.buttonDisabled,
                  pressed && styles.buttonPressed,
                ]}
              >
                <Text style={styles.saveLabel}>{strings.saveRecording}</Text>
              </Pressable>
            </View>
          </LinearGradient>
        </View>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(4,6,20,0.6)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: 320, borderRadius: 32, borderWidth: 1, borderColor: COLORS.glassBorder, padding: 20, gap: 14 },
  title: { color: COLORS.warm, fontFamily: FONTS.heading, fontSize: 17, textAlign: 'center' },
  input: {
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    color: COLORS.ink,
    fontSize: 17,
  },
  buttons: { flexDirection: 'row', gap: 10 },
  button: { flex: 1, minHeight: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  cancelButton: { borderWidth: 1, borderColor: COLORS.glassBorder },
  saveButton: { backgroundColor: COLORS.warm },
  buttonDisabled: { opacity: 0.5 },
  buttonPressed: { transform: [{ scale: 0.98 }] },
  cancelLabel: { color: COLORS.ink, fontSize: 16, fontWeight: '600' },
  saveLabel: { color: COLORS.background, fontFamily: FONTS.heading, fontSize: 16 },
});
