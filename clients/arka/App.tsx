import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { useFonts, Unbounded_700Bold, Unbounded_800ExtraBold } from '@expo-google-fonts/unbounded';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import AlarmKit, { useAlarms } from 'react-native-ios-alarmkit';
import type { Alarm, Weekday } from 'react-native-ios-alarmkit';
import { TimeDial } from './src/components/TimeDial';
import { SkyHero } from './src/components/SkyHero';
import { WeekdayPicker } from './src/components/WeekdayPicker';
import { TrackCarousel } from './src/components/TrackCarousel';
import { AlarmList } from './src/components/AlarmList';
import { useTracks } from './src/use-tracks';
import { setTrackAlarm } from './src/alarms/alarm-scheduler';
import { formatAlarmTime } from './src/alarms/alarm-format';
import type { AlarmTime } from './src/alarms/alarm-format';
import { getAlarmLabels } from './src/alarms/alarm-labels';
import type { AlarmLabels } from './src/alarms/alarm-labels';
import { getApiUrl, getPlatformHeaders } from './src/api/platform-api';
import { getIsSoundDownloaded, getSoundFile } from './src/sounds/alarm-sounds';
import type { Track } from './src/api/track';
import { COLORS, DEFAULT_HOUR, DEFAULT_MINUTE, FONTS } from './src/constants';

const getPreviewSource = (track: Track, deviceUuid: string) =>
  getIsSoundDownloaded(track)
    ? { uri: getSoundFile(track).uri }
    : { uri: getApiUrl(track.audioPath), headers: getPlatformHeaders(deviceUuid) };

export default function App() {
  const [areFontsLoaded] = useFonts({ Unbounded_700Bold, Unbounded_800ExtraBold });
  const { deviceUuid, tracks, error } = useTracks();
  const { alarms } = useAlarms();
  const player = useAudioPlayer(null);
  const playerStatus = useAudioPlayerStatus(player);
  const [time, setTime] = useState<AlarmTime>({ hour: DEFAULT_HOUR, minute: DEFAULT_MINUTE });
  const [weekdays, setWeekdays] = useState<Weekday[]>([]);
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const [previewTrackId, setPreviewTrackId] = useState<string | null>(null);
  const [alarmLabels, setAlarmLabels] = useState<AlarmLabels>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isScheduling, setIsScheduling] = useState(false);

  const selectedTrack = tracks.find((track) => track.trackId === selectedTrackId) ?? tracks.at(0);
  const playingTrackId = playerStatus.playing ? previewTrackId : null;

  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: true });
  }, []);

  useEffect(() => {
    void getAlarmLabels().then(setAlarmLabels);
  }, [alarms]);

  const handleTogglePreview = (track: Track) => {
    if (!deviceUuid) {
      return;
    }
    if (track.trackId === playingTrackId) {
      player.pause();
      return;
    }
    if (track.trackId !== previewTrackId) {
      player.replace(getPreviewSource(track, deviceUuid));
      setPreviewTrackId(track.trackId);
    }
    void player.seekTo(0);
    player.play();
  };

  const handleSchedule = async () => {
    if (!deviceUuid || !selectedTrack) {
      return;
    }
    setIsScheduling(true);
    setStatusMessage(null);
    try {
      await setTrackAlarm({ time, weekdays, track: selectedTrack, deviceUuid });
      setAlarmLabels(await getAlarmLabels());
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setStatusMessage(`Разбужу в ${formatAlarmTime(time)} под «${selectedTrack.title}»`);
    } catch (scheduleError) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setStatusMessage(scheduleError instanceof Error ? scheduleError.message : String(scheduleError));
    } finally {
      setIsScheduling(false);
    }
  };

  const handleCancel = (alarm: Alarm) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    void AlarmKit.cancel(alarm.id);
  };

  if (!areFontsLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={COLORS.warm} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content}>
        <SkyHero time={time}>
          <Text style={styles.brand}>Ärka</Text>
          <TimeDial time={time} onChange={setTime} />
        </SkyHero>
        <View style={styles.section}>
          <WeekdayPicker weekdays={weekdays} onChange={setWeekdays} />
        </View>

        <Text style={[styles.heading, styles.section]}>Чем будить</Text>
        {error && <Text style={[styles.error, styles.section]}>Бэкенд недоступен: {error}</Text>}
        {!error && tracks.length === 0 && <ActivityIndicator color={COLORS.warm} />}
        <TrackCarousel
          tracks={tracks}
          selectedTrackId={selectedTrack?.trackId ?? null}
          playingTrackId={playingTrackId}
          onSelect={(track) => setSelectedTrackId(track.trackId)}
          onTogglePreview={handleTogglePreview}
        />

        <View style={styles.section}>
          <Pressable
            style={({ pressed }) => [
              styles.button,
              (isScheduling || !selectedTrack) && styles.buttonDisabled,
              pressed && styles.buttonPressed,
            ]}
            disabled={isScheduling || !selectedTrack}
            onPress={() => void handleSchedule()}
          >
            <Text style={styles.buttonLabel}>
              {isScheduling ? 'Ставлю…' : `Разбудить в ${formatAlarmTime(time)}`}
            </Text>
          </Pressable>
          {statusMessage && <Text style={styles.status}>{statusMessage}</Text>}
        </View>

        <Text style={[styles.heading, styles.section]}>Мои утра</Text>
        <View style={styles.section}>
          <AlarmList alarms={alarms} alarmLabels={alarmLabels} onCancel={handleCancel} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' },
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingBottom: 56, gap: 18 },
  section: { paddingHorizontal: 16 },
  brand: { color: COLORS.warm, fontFamily: FONTS.heading, fontSize: 18, textAlign: 'center', paddingTop: 64 },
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
