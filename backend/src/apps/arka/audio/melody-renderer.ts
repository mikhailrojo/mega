import type { Melody, MelodyNote, MelodyVoice, Waveform } from '../domain/melody.js';
import {
  ATTACK_SECONDS,
  BELL_DECAY_PER_SECOND,
  MAX_INT16,
  PEAK_LEVEL,
  RELEASE_SECONDS,
  SECONDS_PER_MINUTE,
  START_GAIN,
} from './audio.constants.js';
import { getPitchFrequency } from './pitch.js';

type ScheduledNote = {
  frequency: number;
  startSeconds: number;
  durationSeconds: number;
};

const BELL_HARMONICS = [
  { ratio: 1, amplitude: 1 },
  { ratio: 2.76, amplitude: 0.4 },
  { ratio: 5.4, amplitude: 0.2 },
];

const getBeatSeconds = (bpm: number): number => SECONDS_PER_MINUTE / bpm;

const getVoiceBeats = (voice: MelodyVoice): number =>
  voice.notes.reduce((beatSum, note) => beatSum + note.beats, 0);

const getPhraseBeats = (melody: Melody): number =>
  Math.max(...melody.voices.map(getVoiceBeats));

export const getMelodyDurationSeconds = (melody: Melody): number =>
  getPhraseBeats(melody) * melody.repeats * getBeatSeconds(melody.bpm);

const getWaveValue = (waveform: Waveform, phase: number, elapsedSeconds: number): number => {
  if (waveform === 'sine') {
    return Math.sin(phase);
  }
  if (waveform === 'triangle') {
    return (2 / Math.PI) * Math.asin(Math.sin(phase));
  }
  const decay = Math.exp(-BELL_DECAY_PER_SECOND * elapsedSeconds);
  return (
    decay *
    BELL_HARMONICS.reduce(
      (harmonicSum, harmonic) =>
        harmonicSum + harmonic.amplitude * Math.sin(phase * harmonic.ratio),
      0,
    )
  );
};

const getEnvelope = (elapsedSeconds: number, durationSeconds: number): number => {
  const attack = Math.min(1, elapsedSeconds / ATTACK_SECONDS);
  const release = Math.min(1, (durationSeconds - elapsedSeconds) / RELEASE_SECONDS);
  return Math.max(0, Math.min(attack, release));
};

const scheduleVoiceNotes = (
  notes: MelodyNote[],
  beatSeconds: number,
  phraseSeconds: number,
  repeats: number,
): ScheduledNote[] =>
  Array.from({ length: repeats }, (_, repeatIndex) =>
    notes.reduce<{ elapsedBeats: number; scheduled: ScheduledNote[] }>(
      (accumulator, note) => ({
        elapsedBeats: accumulator.elapsedBeats + note.beats,
        scheduled:
          note.pitch === null
            ? accumulator.scheduled
            : [
                ...accumulator.scheduled,
                {
                  frequency: getPitchFrequency(note.pitch),
                  startSeconds:
                    repeatIndex * phraseSeconds + accumulator.elapsedBeats * beatSeconds,
                  durationSeconds: note.beats * beatSeconds,
                },
              ],
      }),
      { elapsedBeats: 0, scheduled: [] },
    ).scheduled,
  ).flat();

const renderVoice = (
  voice: MelodyVoice,
  scheduledNotes: ScheduledNote[],
  sampleCount: number,
  sampleRate: number,
): Float64Array => {
  const buffer = new Float64Array(sampleCount);
  scheduledNotes.forEach((note) => {
    const firstSample = Math.round(note.startSeconds * sampleRate);
    const lastSample = Math.min(
      sampleCount,
      firstSample + Math.round(note.durationSeconds * sampleRate),
    );
    for (let sampleIndex = firstSample; sampleIndex < lastSample; sampleIndex += 1) {
      const elapsedSeconds = (sampleIndex - firstSample) / sampleRate;
      const phase = 2 * Math.PI * note.frequency * elapsedSeconds;
      buffer[sampleIndex] +=
        voice.volume *
        getEnvelope(elapsedSeconds, note.durationSeconds) *
        getWaveValue(voice.waveform, phase, elapsedSeconds);
    }
  });
  return buffer;
};

const getCrescendoGain = (sampleIndex: number, sampleCount: number): number =>
  START_GAIN + (1 - START_GAIN) * (sampleIndex / sampleCount);

export const renderMelody = (melody: Melody, sampleRate: number): Int16Array => {
  const beatSeconds = getBeatSeconds(melody.bpm);
  const phraseSeconds = getPhraseBeats(melody) * beatSeconds;
  const sampleCount = Math.round(getMelodyDurationSeconds(melody) * sampleRate);
  const voiceBuffers = melody.voices.map((voice) =>
    renderVoice(
      voice,
      scheduleVoiceNotes(voice.notes, beatSeconds, phraseSeconds, melody.repeats),
      sampleCount,
      sampleRate,
    ),
  );
  const mixed = Float64Array.from({ length: sampleCount }, (_, sampleIndex) =>
    voiceBuffers.reduce((sampleSum, buffer) => sampleSum + buffer[sampleIndex], 0) *
    getCrescendoGain(sampleIndex, sampleCount),
  );
  const peak = mixed.reduce((maximum, sample) => Math.max(maximum, Math.abs(sample)), 0);
  const normalization = peak === 0 ? 0 : PEAK_LEVEL / peak;
  return Int16Array.from(mixed, (sample) => Math.round(sample * normalization * MAX_INT16));
};
