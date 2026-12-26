import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { getDocumentAsync } from 'expo-document-picker';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import type { Alarm, Weekday } from 'react-native-ios-alarmkit';
import { TimeDial } from '../components/TimeDial';
import { SkyHero } from '../components/SkyHero';
import { WeekdayPicker } from '../components/WeekdayPicker';
import { SoundCarousel } from '../components/SoundCarousel';
import { AlarmList } from '../components/AlarmList';
import { SettingsButton } from '../components/SettingsButton';
import { SettingsSheet } from '../components/SettingsSheet';
import { RecordSheet } from '../components/RecordSheet';
import { TimeWheelSheet } from '../components/TimeWheelSheet';
import { WidgetSync } from '../widgets/WidgetSync';
import { useTracks } from '../use-tracks';
import { setSoundAlarm } from '../alarms/alarm-scheduler';
import { cancelAlarm, useAlarms } from '../alarms/alarm-engine';
import { getAlarmErrorMessage } from '../alarms/alarm-errors';
import { formatAlarmTime, getRoundedTime } from '../alarms/alarm-format';
import type { AlarmTime } from '../alarms/alarm-format';
import { getAlarmLabels } from '../alarms/alarm-labels';
import type { AlarmLabels } from '../alarms/alarm-labels';
import { getCatalogSounds } from '../sounds/alarm-sound';
import type { AlarmSound } from '../sounds/alarm-sound';
import { getIsSoundDownloaded, getSoundFile, setSoundDownloaded } from '../sounds/alarm-sounds';
import { getOwnSounds, setOwnSoundImported, setOwnSoundRemoved, setOwnSoundRenamed } from '../sounds/own-sounds';
import { getHiddenSoundIds, setSoundHidden } from '../sounds/hidden-sounds';
import { useSettings, useStrings } from '../settings/SettingsProvider';
import { ANALYTICS_EVENTS, track } from '../analytics/track';
import { COLORS, FONTS, MINUTE_STEP } from '../constants';
import type { Strings } from '../i18n/strings';

const AUDIO_MIME_TYPE = 'audio/*';
const OWN_SOUND_ANALYTICS_ID = 'own';

type OwnSoundSource = 'record' | 'file';

const getRecordingName = (strings: Strings, now: Date): string =>
  strings.recordingName(formatAlarmTime({ hour: now.getHours(), minute: now.getMinutes() }));

export const AlarmScreen = () => {
  const strings = useStrings();
  const { language } = useSettings();
  const { deviceUuid, tracks, error } = useTracks();
  const { alarms } = useAlarms();
  const player = useAudioPlayer(null);
  const playerStatus = useAudioPlayerStatus(player);
  const [time, setTime] = useState<AlarmTime>(() => getRoundedTime(new Date(), MINUTE_STEP));
  const [weekdays, setWeekdays] = useState<Weekday[]>([]);
  const [selectedSoundId, setSelectedSoundId] = useState<string | null>(null);
  const [previewSoundId, setPreviewSoundId] = useState<string | null>(null);
  const [ownSounds, setOwnSounds] = useState<AlarmSound[]>([]);
  const [hiddenSoundIds, setHiddenSoundIds] = useState<string[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [alarmLabels, setAlarmLabels] = useState<AlarmLabels>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isScheduling, setIsScheduling] = useState(false);
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const [isRecordVisible, setIsRecordVisible] = useState(false);
  const [isWheelVisible, setIsWheelVisible] = useState(false);
  const [isDraggingSun, setIsDraggingSun] = useState(false);
  const [loadingSoundId, setLoadingSoundId] = useState<string | null>(null);

  const sounds = [...ownSounds, ...getCatalogSounds(tracks, language)].filter(
    (sound) => !hiddenSoundIds.includes(sound.soundId),
  );
  const selectedSound = sounds.find((sound) => sound.soundId === selectedSoundId) ?? sounds.at(0);
  const playingSoundId = playerStatus.playing ? previewSoundId : null;

  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: true });
    void getOwnSounds().then(setOwnSounds);
    void getHiddenSoundIds().then(setHiddenSoundIds);
  }, []);

  useEffect(() => {
    void getAlarmLabels().then(setAlarmLabels);
  }, [alarms]);

  const handleTogglePreview = async (sound: AlarmSound) => {
    if (!deviceUuid || loadingSoundId) {
      return;
    }
    if (sound.soundId === playingSoundId) {
      player.pause();
      return;
    }
    if (sound.soundId !== previewSoundId) {
      if (!getIsSoundDownloaded(sound)) {
        setLoadingSoundId(sound.soundId);
        try {
          await setSoundDownloaded(sound, deviceUuid);
        } catch {
          setStatusMessage(strings.backendUnavailable);
          return;
        } finally {
          setLoadingSoundId(null);
        }
      }
      player.replace({ uri: getSoundFile(sound).uri });
      setPreviewSoundId(sound.soundId);
    }
    void player.seekTo(0);
    player.play();
  };

  const handleRemoveSound = async (sound: AlarmSound) => {
    track(ANALYTICS_EVENTS.soundRemoved, { soundId: sound.isOwn ? OWN_SOUND_ANALYTICS_ID : sound.soundId });
    if (sound.soundId === previewSoundId) {
      player.pause();
      setPreviewSoundId(null);
    }
    if (sound.isOwn) {
      setOwnSounds(await setOwnSoundRemoved(sound.soundId));
      return;
    }
    setHiddenSoundIds(await setSoundHidden(sound.soundId));
  };

  const handleRenameSound = (sound: AlarmSound) => {
    Alert.prompt(
      strings.renameSoundTitle,
      undefined,
      [
        { text: strings.cancel, style: 'cancel' },
        {
          text: strings.saveRecording,
          onPress: (title?: string) => {
            const trimmedTitle = title?.trim() ?? '';
            if (trimmedTitle !== '') {
              void setOwnSoundRenamed(sound.soundId, trimmedTitle).then(setOwnSounds);
            }
          },
        },
      ],
      'plain-text',
      sound.title,
    );
  };

  const setImportedSound = async (pickedAudio: { uri: string; name: string }, source: OwnSoundSource) => {
    setIsImporting(true);
    setStatusMessage(null);
    try {
      const importedSounds = await setOwnSoundImported(pickedAudio, strings.ownSound);
      setOwnSounds(importedSounds);
      setSelectedSoundId(importedSounds.at(-1)?.soundId ?? null);
      track(ANALYTICS_EVENTS.ownSoundAdded, { source });
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      return true;
    } catch {
      setStatusMessage(strings.importFailed);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return false;
    } finally {
      setIsImporting(false);
    }
  };

  const handlePickFile = async () => {
    const pickerResult = await getDocumentAsync({ type: AUDIO_MIME_TYPE, copyToCacheDirectory: true });
    const pickedAsset = pickerResult.canceled ? undefined : pickerResult.assets.at(0);
    if (pickedAsset) {
      await setImportedSound({ uri: pickedAsset.uri, name: pickedAsset.name }, 'file');
    }
  };

  const handleSaveRecording = async (recordingUri: string) => {
    const isSaved = await setImportedSound({ uri: recordingUri, name: getRecordingName(strings, new Date()) }, 'record');
    if (isSaved) {
      setIsRecordVisible(false);
    }
  };

  const handleSchedule = async () => {
    if (!deviceUuid || !selectedSound) {
      return;
    }
    setIsScheduling(true);
    setStatusMessage(null);
    try {
      await setSoundAlarm({ time, weekdays, sound: selectedSound, deviceUuid, stopLabel: strings.stopAlarm });
      setAlarmLabels(await getAlarmLabels());
      track(ANALYTICS_EVENTS.alarmScheduled, {
        hour: time.hour,
        weekdaysCount: weekdays.length,
        soundId: selectedSound.isOwn ? OWN_SOUND_ANALYTICS_ID : selectedSound.soundId,
      });
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setStatusMessage(strings.scheduled(formatAlarmTime(time), selectedSound.title));
    } catch (scheduleError) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setStatusMessage(getAlarmErrorMessage(scheduleError, strings));
    } finally {
      setIsScheduling(false);
    }
  };

  const handleCancel = (alarm: Alarm) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    void cancelAlarm(alarm.id);
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content} scrollEnabled={!isDraggingSun}>
        <SkyHero time={time} onChange={setTime} onDragChange={setIsDraggingSun}>
          <View style={styles.topBar}>
            <View style={styles.topBarSide} />
            <Text style={styles.brand}>Ärka</Text>
            <View style={[styles.topBarSide, styles.topBarEnd]}>
              <SettingsButton label={strings.settings} onPress={() => setIsSettingsVisible(true)} />
            </View>
          </View>
          <TimeDial time={time} onChange={setTime} onOpenWheel={() => setIsWheelVisible(true)} />
        </SkyHero>
        <View style={styles.section}>
          <WeekdayPicker weekdays={weekdays} onChange={setWeekdays} />
        </View>

        <Text style={[styles.heading, styles.section]}>{strings.chooseSound}</Text>
        {error && <Text style={[styles.error, styles.section]}>{strings.backendUnavailable}</Text>}
        {!error && tracks.length === 0 && <ActivityIndicator color={COLORS.warm} />}
        <SoundCarousel
          sounds={sounds}
          selectedSoundId={selectedSound?.soundId ?? null}
          playingSoundId={playingSoundId}
          loadingSoundId={loadingSoundId}
          isImporting={isImporting}
          onSelect={(sound) => setSelectedSoundId(sound.soundId)}
          onTogglePreview={(sound) => void handleTogglePreview(sound)}
          onRemove={(sound) => void handleRemoveSound(sound)}
          onRename={handleRenameSound}
          onRecord={() => {
            player.pause();
            setIsRecordVisible(true);
          }}
          onPickFile={() => void handlePickFile()}
        />

        <View style={styles.section}>
          <Pressable
            style={({ pressed }) => [
              styles.button,
              (isScheduling || !selectedSound) && styles.buttonDisabled,
              pressed && styles.buttonPressed,
            ]}
            disabled={isScheduling || !selectedSound}
            onPress={() => void handleSchedule()}
          >
            <Text style={styles.buttonLabel}>{isScheduling ? strings.scheduling : strings.wakeMeAt(formatAlarmTime(time))}</Text>
          </Pressable>
          {statusMessage && <Text style={styles.status}>{statusMessage}</Text>}
        </View>

        <Text style={[styles.heading, styles.section]}>{strings.myMornings}</Text>
        <View style={styles.section}>
          <AlarmList alarms={alarms} alarmLabels={alarmLabels} sounds={sounds} onCancel={handleCancel} />
        </View>
      </ScrollView>
      <WidgetSync alarms={alarms} alarmLabels={alarmLabels} />
      <TimeWheelSheet
        isVisible={isWheelVisible}
        time={time}
        onChange={setTime}
        onClose={() => setIsWheelVisible(false)}
      />
      <RecordSheet
        isVisible={isRecordVisible}
        isSaving={isImporting}
        onSave={(recordingUri) => void handleSaveRecording(recordingUri)}
        onClose={() => setIsRecordVisible(false)}
      />
      <SettingsSheet isVisible={isSettingsVisible} deviceUuid={deviceUuid} onClose={() => setIsSettingsVisible(false)} />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingBottom: 56, gap: 18 },
  section: { paddingHorizontal: 16 },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingTop: 56, paddingHorizontal: 16 },
  topBarSide: { flex: 1 },
  topBarEnd: { alignItems: 'flex-end' },
  brand: { color: COLORS.warm, fontFamily: FONTS.heading, fontSize: 18, textAlign: 'center' },
  heading: { color: COLORS.ink, fontFamily: FONTS.heading, fontSize: 22, marginTop: 6 },
  error: { color: COLORS.danger, fontSize: 15 },
  button: {
    backgroundColor: COLORS.warm,
    borderRadius: 28,
    minHeight: 60,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.sun,
    shadowOpacity: 0.6,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
  },
  buttonDisabled: { opacity: 0.5 },
  buttonPressed: { transform: [{ scale: 0.98 }] },
  buttonLabel: { color: COLORS.background, fontFamily: FONTS.heading, fontSize: 18 },
  status: { color: COLORS.muted, fontSize: 15, textAlign: 'center', marginTop: 12 },
});
