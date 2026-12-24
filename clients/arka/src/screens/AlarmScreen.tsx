import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { getDocumentAsync } from 'expo-document-picker';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import AlarmKit, { useAlarms } from 'react-native-ios-alarmkit';
import type { Alarm, Weekday } from 'react-native-ios-alarmkit';
import { TimeDial } from '../components/TimeDial';
import { SkyHero } from '../components/SkyHero';
import { WeekdayPicker } from '../components/WeekdayPicker';
import { SoundCarousel } from '../components/SoundCarousel';
import { AlarmList } from '../components/AlarmList';
import { SettingsButton } from '../components/SettingsButton';
import { SettingsSheet } from '../components/SettingsSheet';
import { WidgetSync } from '../widgets/WidgetSync';
import { useTracks } from '../use-tracks';
import { setSoundAlarm } from '../alarms/alarm-scheduler';
import { getAlarmErrorMessage } from '../alarms/alarm-errors';
import { formatAlarmTime } from '../alarms/alarm-format';
import type { AlarmTime } from '../alarms/alarm-format';
import { getAlarmLabels } from '../alarms/alarm-labels';
import type { AlarmLabels } from '../alarms/alarm-labels';
import { getApiUrl, getPlatformHeaders } from '../api/platform-api';
import { getCatalogSounds } from '../sounds/alarm-sound';
import type { AlarmSound } from '../sounds/alarm-sound';
import { getIsSoundDownloaded, getSoundFile } from '../sounds/alarm-sounds';
import { getOwnSounds, setOwnSoundImported } from '../sounds/own-sounds';
import { useSettings, useStrings } from '../settings/SettingsProvider';
import { COLORS, DEFAULT_HOUR, DEFAULT_MINUTE, FONTS } from '../constants';

const AUDIO_MIME_TYPE = 'audio/*';

const getPreviewSource = (sound: AlarmSound, deviceUuid: string) =>
  getIsSoundDownloaded(sound) || !sound.audioPath
    ? { uri: getSoundFile(sound).uri }
    : { uri: getApiUrl(sound.audioPath), headers: getPlatformHeaders(deviceUuid) };

export const AlarmScreen = () => {
  const strings = useStrings();
  const { language } = useSettings();
  const { deviceUuid, tracks, error } = useTracks();
  const { alarms } = useAlarms();
  const player = useAudioPlayer(null);
  const playerStatus = useAudioPlayerStatus(player);
  const [time, setTime] = useState<AlarmTime>({ hour: DEFAULT_HOUR, minute: DEFAULT_MINUTE });
  const [weekdays, setWeekdays] = useState<Weekday[]>([]);
  const [selectedSoundId, setSelectedSoundId] = useState<string | null>(null);
  const [previewSoundId, setPreviewSoundId] = useState<string | null>(null);
  const [ownSounds, setOwnSounds] = useState<AlarmSound[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [alarmLabels, setAlarmLabels] = useState<AlarmLabels>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isScheduling, setIsScheduling] = useState(false);
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);

  const sounds = [...getCatalogSounds(tracks, language), ...ownSounds];
  const selectedSound = sounds.find((sound) => sound.soundId === selectedSoundId) ?? sounds.at(0);
  const playingSoundId = playerStatus.playing ? previewSoundId : null;

  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: true });
    void getOwnSounds().then(setOwnSounds);
  }, []);

  useEffect(() => {
    void getAlarmLabels().then(setAlarmLabels);
  }, [alarms]);

  const handleTogglePreview = (sound: AlarmSound) => {
    if (!deviceUuid) {
      return;
    }
    if (sound.soundId === playingSoundId) {
      player.pause();
      return;
    }
    if (sound.soundId !== previewSoundId) {
      player.replace(getPreviewSource(sound, deviceUuid));
      setPreviewSoundId(sound.soundId);
    }
    void player.seekTo(0);
    player.play();
  };

  const handleAddOwn = async () => {
    const pickerResult = await getDocumentAsync({ type: AUDIO_MIME_TYPE, copyToCacheDirectory: true });
    const pickedAsset = pickerResult.canceled ? undefined : pickerResult.assets.at(0);
    if (!pickedAsset) {
      return;
    }
    setIsImporting(true);
    setStatusMessage(null);
    try {
      const importedSounds = await setOwnSoundImported({ uri: pickedAsset.uri, name: pickedAsset.name }, strings.ownSound);
      setOwnSounds(importedSounds);
      setSelectedSoundId(importedSounds.at(-1)?.soundId ?? null);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      setStatusMessage(strings.importFailed);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsImporting(false);
    }
  };

  const handleSchedule = async () => {
    if (!deviceUuid || !selectedSound) {
      return;
    }
    setIsScheduling(true);
    setStatusMessage(null);
    try {
      await setSoundAlarm({ time, weekdays, sound: selectedSound, deviceUuid });
      setAlarmLabels(await getAlarmLabels());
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
    void AlarmKit.cancel(alarm.id);
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content}>
        <SkyHero time={time}>
          <View style={styles.topBar}>
            <View style={styles.topBarSide} />
            <Text style={styles.brand}>Ärka</Text>
            <View style={[styles.topBarSide, styles.topBarEnd]}>
              <SettingsButton label={strings.settings} onPress={() => setIsSettingsVisible(true)} />
            </View>
          </View>
          <TimeDial time={time} onChange={setTime} />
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
          isImporting={isImporting}
          onSelect={(sound) => setSelectedSoundId(sound.soundId)}
          onTogglePreview={handleTogglePreview}
          onAddOwn={() => void handleAddOwn()}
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
          <AlarmList alarms={alarms} alarmLabels={alarmLabels} onCancel={handleCancel} />
        </View>
      </ScrollView>
      <WidgetSync alarms={alarms} alarmLabels={alarmLabels} />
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
