import { describe, expect, it } from 'vitest';
import { getPitchFrequency } from './pitch.js';
import { parseNotation } from './notation.js';
import { getMelodyDurationSeconds, renderMelody } from './melody-renderer.js';
import { getSourceDurationSeconds } from '../tracks.mapper.js';
import { encodeWav } from './wav-encoder.js';
import { MAX_INT16, PEAK_LEVEL, SAMPLE_RATE, WAV_HEADER_BYTES } from './audio.constants.js';
import { TRACKS } from '../constants/tracks.js';
import type { Melody } from '../domain/melody.js';

const MAX_ALARM_SECONDS = 30;

const SIMPLE_MELODY: Melody = {
  bpm: 120,
  repeats: 2,
  voices: [{ waveform: 'sine', volume: 1, notes: parseNotation('A4:1 -:1') }],
};

describe('getPitchFrequency', () => {
  it('maps A4 to 440 Hz and C5 to about 523 Hz', () => {
    expect(getPitchFrequency('A4')).toBeCloseTo(440);
    expect(getPitchFrequency('C5')).toBeCloseTo(523.25, 1);
  });

  it('throws on an invalid pitch', () => {
    expect(() => getPitchFrequency('H2')).toThrow();
  });
});

describe('parseNotation', () => {
  it('parses notes and rests', () => {
    expect(parseNotation('C5:0.5 -:1')).toEqual([
      { pitch: 'C5', beats: 0.5 },
      { pitch: null, beats: 1 },
    ]);
  });
});

describe('renderMelody', () => {
  it('renders the expected length and normalizes the peak', () => {
    const samples = renderMelody(SIMPLE_MELODY, SAMPLE_RATE);
    const peak = samples.reduce((maximum, sample) => Math.max(maximum, Math.abs(sample)), 0);
    expect(getMelodyDurationSeconds(SIMPLE_MELODY)).toBe(2);
    expect(samples.length).toBe(2 * SAMPLE_RATE);
    expect(peak).toBe(Math.round(PEAK_LEVEL * MAX_INT16));
  });

  it('keeps rests silent', () => {
    const samples = renderMelody(SIMPLE_MELODY, SAMPLE_RATE);
    const restSample = samples.at(Math.round(0.75 * SAMPLE_RATE));
    expect(restSample).toBe(0);
  });
});

describe('encodeWav', () => {
  it('writes a valid PCM header', () => {
    const wav = encodeWav(Int16Array.from([0, 1, -1]), SAMPLE_RATE);
    expect(wav.length).toBe(WAV_HEADER_BYTES + 6);
    expect(wav.toString('ascii', 0, 4)).toBe('RIFF');
    expect(wav.toString('ascii', 8, 12)).toBe('WAVE');
    expect(wav.readUInt32LE(24)).toBe(SAMPLE_RATE);
    expect(wav.readUInt32LE(40)).toBe(6);
  });
});

describe('TRACKS', () => {
  it('has unique ids and every track fits under the alarm length limit', () => {
    const trackIds = TRACKS.map((track) => track.trackId);
    expect(new Set(trackIds).size).toBe(trackIds.length);
    TRACKS.forEach((track) => {
      expect(getSourceDurationSeconds(track.source)).toBeLessThanOrEqual(MAX_ALARM_SECONDS);
    });
  });
});
