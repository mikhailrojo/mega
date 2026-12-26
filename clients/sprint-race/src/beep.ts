import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';

const BEEP_SOURCE = require('../assets/sounds/beep.wav');

void setAudioModeAsync({ playsInSilentMode: true }).catch(() => undefined);

export const useBeep = () => {
  const player = useAudioPlayer(BEEP_SOURCE);
  return () => {
    void player.seekTo(0);
    player.play();
  };
};
