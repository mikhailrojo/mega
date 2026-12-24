import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  requestRecordingPermissionsAsync,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { COLORS, FONTS } from '../constants';
import { useStrings } from '../settings/SettingsProvider';
import { formatRecordingDuration, OWN_SOUND_MAX_SECONDS } from '../sounds/recording';

type RecordSheetProps = {
  isVisible: boolean;
  isSaving: boolean;
  onSave: (recordingUri: string) => void;
  onClose: () => void;
};

type RecordPhase = 'idle' | 'recording' | 'recorded' | 'denied';

const MILLISECONDS_PER_SECOND = 1000;

export const RecordSheet = ({ isVisible, isSaving, onSave, onClose }: RecordSheetProps) => {
  const strings = useStrings();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);
  const [phase, setPhase] = useState<RecordPhase>('idle');
  const recordedSeconds = recorderState.durationMillis / MILLISECONDS_PER_SECOND;
  const isRecordingFinished = phase === 'recording' && !recorderState.isRecording && recorderState.durationMillis > 0;
  const visiblePhase: RecordPhase = isRecordingFinished ? 'recorded' : phase;

  useEffect(() => {
    if (!isVisible) {
      return;
    }
    void setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
    return () => {
      void setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false });
    };
  }, [isVisible]);

  const handleStart = async () => {
    const permission = await requestRecordingPermissionsAsync();
    if (!permission.granted) {
      setPhase('denied');
      return;
    }
    await recorder.prepareToRecordAsync();
    recorder.record({ forDuration: OWN_SOUND_MAX_SECONDS });
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setPhase('recording');
  };

  const handleStop = async () => {
    await recorder.stop();
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPhase('recorded');
  };

  const handleSave = () => {
    if (recorder.uri) {
      onSave(recorder.uri);
    }
  };

  const handleClose = () => {
    if (recorderState.isRecording) {
      void recorder.stop();
    }
    setPhase('idle');
    onClose();
  };

  return (
    <Modal visible={isVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={handleClose}>
      <View style={styles.screen}>
        <View style={styles.header}>
          <Text style={styles.title} accessibilityRole="header">
            {strings.recordTitle}
          </Text>
          <Pressable accessibilityRole="button" onPress={handleClose} style={styles.closeButton}>
            <Text style={styles.closeText}>{strings.close}</Text>
          </Pressable>
        </View>
        <Text style={styles.hint}>{visiblePhase === 'denied' ? strings.microphoneDenied : strings.recordHint}</Text>

        <View style={styles.center}>
          <Text style={styles.timer}>
            {formatRecordingDuration(visiblePhase === 'idle' ? 0 : recordedSeconds)} / {formatRecordingDuration(OWN_SOUND_MAX_SECONDS)}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visiblePhase === 'recording' ? strings.stopRecording : strings.startRecording}
            onPress={() => void (visiblePhase === 'recording' ? handleStop() : handleStart())}
            style={({ pressed }) => [styles.recordOuter, pressed && styles.pressed]}
          >
            <View style={visiblePhase === 'recording' ? styles.stopInner : styles.recordInner} />
          </Pressable>
          <Text style={styles.recordLabel}>
            {visiblePhase === 'recording' ? strings.stopRecording : visiblePhase === 'recorded' ? strings.recordAgain : strings.startRecording}
          </Text>
        </View>

        {visiblePhase === 'recorded' && (
          <Pressable
            accessibilityRole="button"
            disabled={isSaving}
            onPress={handleSave}
            style={({ pressed }) => [styles.saveButton, pressed && styles.pressed]}
          >
            {isSaving ? <ActivityIndicator color={COLORS.background} /> : <Text style={styles.saveText}>{strings.saveRecording}</Text>}
          </Pressable>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background, padding: 20, paddingBottom: 48 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: COLORS.ink, fontFamily: FONTS.heading, fontSize: 22 },
  closeButton: { minHeight: 44, justifyContent: 'center', paddingLeft: 12 },
  closeText: { color: COLORS.warm, fontSize: 17, fontWeight: '600' },
  hint: { color: COLORS.muted, fontSize: 15, lineHeight: 21, marginTop: 8 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20 },
  timer: { color: COLORS.ink, fontFamily: FONTS.heading, fontSize: 28, fontVariant: ['tabular-nums'] },
  recordOuter: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 6,
    borderColor: COLORS.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordInner: { width: 82, height: 82, borderRadius: 41, backgroundColor: COLORS.sun },
  stopInner: { width: 42, height: 42, borderRadius: 10, backgroundColor: COLORS.sun },
  recordLabel: { color: COLORS.muted, fontSize: 15 },
  pressed: { transform: [{ scale: 0.96 }] },
  saveButton: {
    minHeight: 56,
    borderRadius: 28,
    backgroundColor: COLORS.warm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: { color: COLORS.background, fontFamily: FONTS.heading, fontSize: 18 },
});
