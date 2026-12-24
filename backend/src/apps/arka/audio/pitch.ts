import {
  REFERENCE_FREQUENCY,
  REFERENCE_MIDI_NOTE,
  SEMITONES_PER_OCTAVE,
} from './audio.constants.js';

const NOTE_OFFSETS: Record<string, number> = {
  C: 0,
  'C#': 1,
  D: 2,
  'D#': 3,
  E: 4,
  F: 5,
  'F#': 6,
  G: 7,
  'G#': 8,
  A: 9,
  'A#': 10,
  B: 11,
};

const PITCH_PATTERN = /^([A-G]#?)(-?\d)$/;
const MIDI_OCTAVE_OFFSET = 1;

export const getPitchFrequency = (pitch: string): number => {
  const match = PITCH_PATTERN.exec(pitch);
  const noteName = match?.at(1);
  const octave = match?.at(2);
  const noteOffset = noteName === undefined ? undefined : NOTE_OFFSETS[noteName];
  if (octave === undefined || noteOffset === undefined) {
    throw new Error(`Invalid pitch: ${pitch}`);
  }
  const midiNote =
    (Number(octave) + MIDI_OCTAVE_OFFSET) * SEMITONES_PER_OCTAVE + noteOffset;
  return (
    REFERENCE_FREQUENCY *
    2 ** ((midiNote - REFERENCE_MIDI_NOTE) / SEMITONES_PER_OCTAVE)
  );
};
