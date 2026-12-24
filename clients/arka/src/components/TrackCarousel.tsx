import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import type { Track } from '../api/track';
import { getTrackGradient, getWaveformBars } from '../tracks/track-visuals';
import { COLORS, FONTS } from '../constants';

type TrackCarouselProps = {
  tracks: Track[];
  selectedTrackId: string | null;
  playingTrackId: string | null;
  onSelect: (track: Track) => void;
  onTogglePreview: (track: Track) => void;
};

const BAR_COUNT = 18;
const WAVEFORM_HEIGHT = 44;
const CARD_WIDTH = 156;

export const TrackCarousel = ({
  tracks,
  selectedTrackId,
  playingTrackId,
  onSelect,
  onTogglePreview,
}: TrackCarouselProps) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
    {tracks.map((track, trackIndex) => {
      const isSelected = track.trackId === selectedTrackId;
      const isPlaying = track.trackId === playingTrackId;
      return (
        <Pressable
          key={track.trackId}
          accessibilityRole="radio"
          accessibilityState={{ selected: isSelected }}
          accessibilityLabel={`${track.title}, ${Math.round(track.durationSeconds)} секунд`}
          onPress={() => {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onSelect(track);
          }}
          style={({ pressed }) => [styles.cardShell, isSelected && styles.cardSelected, pressed && styles.cardPressed]}
        >
          <LinearGradient colors={getTrackGradient(trackIndex)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
            <View style={styles.waveform}>
              {getWaveformBars(track.trackId, BAR_COUNT).map((barHeight, barIndex) => (
                <View
                  key={barIndex}
                  style={[styles.bar, { height: barHeight * WAVEFORM_HEIGHT, opacity: isPlaying ? 1 : 0.7 }]}
                />
              ))}
            </View>
            <Text style={styles.title} numberOfLines={2}>{track.title}</Text>
            <View style={styles.footer}>
              <Text style={styles.meta}>{Math.round(track.durationSeconds)} с</Text>
              <Pressable
                accessibilityLabel={isPlaying ? `Пауза ${track.title}` : `Послушать ${track.title}`}
                style={styles.play}
                onPress={() => onTogglePreview(track)}
              >
                <Text style={styles.playIcon}>{isPlaying ? '❚❚' : '▶'}</Text>
              </Pressable>
            </View>
          </LinearGradient>
        </Pressable>
      );
    })}
  </ScrollView>
);

const styles = StyleSheet.create({
  row: { gap: 12, paddingHorizontal: 16, paddingVertical: 6 },
  cardShell: { borderRadius: 26, borderWidth: 3, borderColor: 'transparent' },
  cardSelected: { borderColor: COLORS.ink, transform: [{ scale: 1.03 }] },
  cardPressed: { transform: [{ scale: 0.97 }] },
  card: { width: CARD_WIDTH, height: 196, borderRadius: 23, padding: 14, justifyContent: 'space-between' },
  waveform: { height: WAVEFORM_HEIGHT, flexDirection: 'row', alignItems: 'center', gap: 3 },
  bar: { flex: 1, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.9)' },
  title: { color: COLORS.ink, fontFamily: FONTS.heading, fontSize: 17, lineHeight: 21 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  meta: { color: COLORS.ink, fontSize: 13, opacity: 0.85 },
  play: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(11,15,46,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: { color: COLORS.ink, fontSize: 15 },
});
