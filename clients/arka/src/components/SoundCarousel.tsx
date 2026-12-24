import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import type { AlarmSound } from '../sounds/alarm-sound';
import { getTrackGradient, getWaveformBars, OWN_SOUND_GRADIENT } from '../tracks/track-visuals';
import { COLORS, FONTS } from '../constants';
import { useStrings } from '../settings/SettingsProvider';

type SoundCarouselProps = {
  sounds: AlarmSound[];
  selectedSoundId: string | null;
  playingSoundId: string | null;
  isImporting: boolean;
  onSelect: (sound: AlarmSound) => void;
  onTogglePreview: (sound: AlarmSound) => void;
  onAddOwn: () => void;
};

const BAR_COUNT = 18;
const WAVEFORM_HEIGHT = 44;
const CARD_WIDTH = 156;
const CARD_HEIGHT = 196;

export const SoundCarousel = ({
  sounds,
  selectedSoundId,
  playingSoundId,
  isImporting,
  onSelect,
  onTogglePreview,
  onAddOwn,
}: SoundCarouselProps) => {
  const strings = useStrings();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {sounds.map((sound, soundIndex) => {
        const isSelected = sound.soundId === selectedSoundId;
        const isPlaying = sound.soundId === playingSoundId;
        const durationSeconds = Math.round(sound.durationSeconds);
        return (
          <Pressable
            key={sound.soundId}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={strings.trackLabel(sound.title, durationSeconds)}
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onSelect(sound);
            }}
            style={({ pressed }) => [styles.cardShell, isSelected && styles.cardSelected, pressed && styles.cardPressed]}
          >
            <LinearGradient
              colors={sound.isOwn ? OWN_SOUND_GRADIENT : getTrackGradient(soundIndex)}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.card}
            >
              <View style={styles.waveform}>
                {getWaveformBars(sound.soundId, BAR_COUNT).map((barHeight, barIndex) => (
                  <View
                    key={barIndex}
                    style={[styles.bar, { height: barHeight * WAVEFORM_HEIGHT, opacity: isPlaying ? 1 : 0.7 }]}
                  />
                ))}
              </View>
              <View>
                {sound.isOwn && <Text style={styles.badge}>{strings.ownSound}</Text>}
                <Text style={styles.title} numberOfLines={2}>
                  {sound.title}
                </Text>
              </View>
              <View style={styles.footer}>
                <Text style={styles.meta}>
                  {durationSeconds} {strings.seconds}
                </Text>
                <Pressable
                  accessibilityLabel={isPlaying ? strings.pause(sound.title) : strings.listen(sound.title)}
                  style={styles.play}
                  onPress={() => onTogglePreview(sound)}
                >
                  <Text style={styles.playIcon}>{isPlaying ? '❚❚' : '▶'}</Text>
                </Pressable>
              </View>
            </LinearGradient>
          </Pressable>
        );
      })}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={strings.addOwnSound}
        disabled={isImporting}
        onPress={onAddOwn}
        style={({ pressed }) => [styles.addCard, pressed && styles.cardPressed]}
      >
        {isImporting ? (
          <>
            <ActivityIndicator color={COLORS.warm} />
            <Text style={styles.addHint}>{strings.importing}</Text>
          </>
        ) : (
          <>
            <Text style={styles.addPlus}>+</Text>
            <Text style={styles.addTitle}>{strings.addOwnSound}</Text>
            <Text style={styles.addHint}>{strings.addOwnSoundHint}</Text>
          </>
        )}
      </Pressable>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  row: { gap: 12, paddingHorizontal: 16, paddingVertical: 6 },
  cardShell: { borderRadius: 26, borderWidth: 3, borderColor: 'transparent' },
  cardSelected: { borderColor: COLORS.ink, transform: [{ scale: 1.03 }] },
  cardPressed: { transform: [{ scale: 0.97 }] },
  card: { width: CARD_WIDTH, height: CARD_HEIGHT, borderRadius: 23, padding: 14, justifyContent: 'space-between' },
  waveform: { height: WAVEFORM_HEIGHT, flexDirection: 'row', alignItems: 'center', gap: 3 },
  bar: { flex: 1, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.9)' },
  badge: { color: COLORS.ink, fontSize: 12, fontWeight: '700', opacity: 0.8, marginBottom: 2 },
  title: { color: COLORS.ink, fontFamily: FONTS.heading, fontSize: 16, lineHeight: 20 },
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
  addCard: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT + 6,
    borderRadius: 26,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.glassBorder,
    backgroundColor: COLORS.glass,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    gap: 6,
  },
  addPlus: { color: COLORS.warm, fontFamily: FONTS.display, fontSize: 40, lineHeight: 44 },
  addTitle: { color: COLORS.ink, fontFamily: FONTS.heading, fontSize: 16, textAlign: 'center' },
  addHint: { color: COLORS.muted, fontSize: 13, textAlign: 'center' },
});
