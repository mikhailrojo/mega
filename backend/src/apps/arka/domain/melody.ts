export type Waveform = 'sine' | 'triangle' | 'bell';

export type MelodyNote = {
  pitch: string | null;
  beats: number;
};

export type MelodyVoice = {
  waveform: Waveform;
  volume: number;
  notes: MelodyNote[];
};

export type Melody = {
  bpm: number;
  repeats: number;
  voices: MelodyVoice[];
};
