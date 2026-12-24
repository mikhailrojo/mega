import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAudioPlayer } from 'expo-audio';

import { track } from '../analytics/track';
import { AUDIO_BASE_URL, AUDIO_EXTENSION } from '../constants/config';
import { useLanguage } from '../i18n/LanguageContext';
import { useColors } from '../theme/colors';

const BUTTON_SIZE = 32;
const ICON_SIZE = 16;

const getAudioUrl = (audio: string): string =>
  `${AUDIO_BASE_URL}/${encodeURIComponent(audio)}${AUDIO_EXTENSION}`;

const AudioButton = ({ audio }: { audio: string }) => {
  const colors = useColors();
  const { t } = useLanguage();
  const player = useAudioPlayer(getAudioUrl(audio));

  const handlePress = () => {
    player.seekTo(0);
    player.play();
    track('audio_played', { word: audio });
  };

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={t.play}
      hitSlop={8}
      style={[styles.button, { backgroundColor: colors.surface }]}
    >
      <Ionicons name="volume-high" size={ICON_SIZE} color={colors.accent} />
    </Pressable>
  );
};

export const PlayButton = ({ audio }: { audio: string | null }) => {
  if (!audio || !AUDIO_BASE_URL) {
    return null;
  }
  return <AudioButton audio={audio} />;
};

const styles = StyleSheet.create({
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 1px 3px rgba(14, 23, 38, 0.1)',
  },
});
