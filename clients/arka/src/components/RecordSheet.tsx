import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  requestRecordingPermissionsAsync,
  RecordingPresets,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { COLORS, FONTS } from '../constants';
import { useStrings } from '../settings/SettingsProvider';
import { formatRecordingDuration, getShownRecordedSeconds, OWN_SOUND_MAX_SECONDS } from '../sounds/recording';
import type { RecordPhase } from '../sounds/recording';

type RecordSheetProps = {
  isVisible: boolean;
  isSaving: boolean;
  onSave: (recordingUri: string) => void;
  onClose: () => void;
};

export const RecordSheet = ({ isVisible, isSaving, onSave, onClose }: RecordSheetProps) => {
  const strings = useStrings();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);
  const player = useAudioPlayer(null);
  const playerStatus = useAudioPlayerStatus(player);
  const [phase, setPhase] = useState<RecordPhase>('idle');
  const [stoppedMillis, setStoppedMillis] = useState(0);
  const isRecordingFinished = phase === 'recording' && !recorderState.isRecording && recorderState.durationMillis > 0;
  const visiblePhase: RecordPhase = isRecordingFinished ? 'recorded' : phase;
  const recordedSeconds = getShownRecordedSeconds(visiblePhase, recorderState.durationMillis, stoppedMillis);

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
    player.pause();
    setStoppedMillis(0);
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
    setStoppedMillis(recorderState.durationMillis);
    await recorder.stop();
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPhase('recorded');
  };

  const handleTogglePreview = () => {
    if (!recorder.uri) {
      return;
    }
    if (playerStatus.playing) {
      player.pause();
      return;
    }
    player.replace({ uri: recorder.uri });
    void player.seekTo(0);
    player.play();
  };

  const handleSave = () => {
    player.pause();
    if (recorder.uri) {
      onSave(recorder.uri);
    }
  };

  const handleDone = async () => {
    player.pause();
    if (recorderState.isRecording) {
      setStoppedMillis(recorderState.durationMillis);
      await recorder.stop();
    }
    if (recorder.uri && (phase === 'recording' || phase === 'recorded')) {
      onSave(recorder.uri);
      return;
    }
    handleClose();
  };

  const handleClose = () => {
    player.pause();
    setStoppedMillis(0);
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
          <Pressable accessibilityRole="button" onPress={handleClose} style={styles.cancelButton}>
            <Text style={styles.cancelText}>{strings.cancel}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={isSaving}
            onPress={() => void handleDone()}
            style={styles.closeButton}
          >
            {isSaving ? <ActivityIndicator color={COLORS.warm} /> : <Text style={styles.closeText}>{strings.close}</Text>}
          </Pressable>
        </View>
        <Text style={styles.title} accessibilityRole="header">
          {strings.recordTitle}
        </Text>
        <Text style={styles.hint}>{visiblePhase === 'denied' ? strings.microphoneDenied : strings.recordHint}</Text>

        <View style={styles.center}>
          <Text style={styles.timer}>
            {formatRecordingDuration(recordedSeconds)} / {formatRecordingDuration(OWN_SOUND_MAX_SECONDS)}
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
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={handleTogglePreview}
              style={({ pressed }) => [styles.listenButton, pressed && styles.pressed]}
            >
              <Text style={styles.listenText}>
                {playerStatus.playing ? `❚❚ ${strings.pauseRecording}` : `▶ ${strings.listenRecording}`}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={isSaving}
              onPress={handleSave}
              style={({ pressed }) => [styles.saveButton, pressed && styles.pressed]}
            >
              {isSaving ? <ActivityIndicator color={COLORS.background} /> : <Text style={styles.saveText}>{strings.saveRecording}</Text>}
            </Pressable>
          </View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background, padding: 20, paddingBottom: 48 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: COLORS.ink, fontFamily: FONTS.heading, fontSize: 22, marginTop: 8 },
  cancelButton: { minHeight: 44, justifyContent: 'center', paddingRight: 12 },
  cancelText: { color: COLORS.muted, fontSize: 17, fontWeight: '600' },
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
  actions: { flexDirection: 'row', gap: 12 },
  listenButton: {
    flex: 1,
    minHeight: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listenText: { color: COLORS.ink, fontFamily: FONTS.heading, fontSize: 16 },
  saveButton: {
    flex: 1,
    minHeight: 56,
    borderRadius: 28,
    backgroundColor: COLORS.warm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: { color: COLORS.background, fontFamily: FONTS.heading, fontSize: 18 },
});
