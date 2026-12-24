import { parseNotation } from '../audio/notation.js';
import type { TrackDefinition } from '../domain/track.js';

const ARTIST = 'Ärka Originals';
const LICENSE = 'CC0';

export const TRACKS: TrackDefinition[] = [
  {
    trackId: 'sunrise',
    title: 'Рассвет',
    artist: ARTIST,
    license: LICENSE,
    melody: {
      bpm: 84,
      repeats: 4,
      voices: [
        {
          waveform: 'sine',
          volume: 0.6,
          notes: parseNotation(
            'C5:0.5 E5:0.5 G5:0.5 C6:0.5 G5:0.5 E5:0.5 D5:0.5 G5:0.5 A4:0.5 C5:0.5 E5:0.5 A5:0.5 G5:0.5 E5:0.5 D5:1',
          ),
        },
        {
          waveform: 'sine',
          volume: 0.4,
          notes: parseNotation('C3:2 G2:2 A2:2 F2:2'),
        },
      ],
    },
  },
  {
    trackId: 'morning-coffee',
    title: 'Утренний кофе',
    artist: ARTIST,
    license: LICENSE,
    melody: {
      bpm: 100,
      repeats: 5,
      voices: [
        {
          waveform: 'bell',
          volume: 0.55,
          notes: parseNotation(
            'E5:0.5 G5:0.5 A5:1 G5:0.5 E5:0.5 D5:1 C5:0.5 D5:0.5 E5:0.5 G5:0.5 E5:2',
          ),
        },
        {
          waveform: 'triangle',
          volume: 0.35,
          notes: parseNotation('C3:1 G3:1 A2:1 E3:1 F2:1 C3:1 G2:2'),
        },
      ],
    },
  },
  {
    trackId: 'get-up',
    title: 'Подъём',
    artist: ARTIST,
    license: LICENSE,
    melody: {
      bpm: 132,
      repeats: 6,
      voices: [
        {
          waveform: 'triangle',
          volume: 0.6,
          notes: parseNotation(
            'G4:0.5 C5:0.5 E5:0.5 G5:1 E5:0.5 G5:1.5 -:0.5 A5:0.5 G5:0.5 F5:0.5 E5:0.5 D5:0.5 C5:0.5',
          ),
        },
        {
          waveform: 'triangle',
          volume: 0.4,
          notes: parseNotation('C3:1 C3:1 G2:1 G2:1 F2:1 F2:1 G2:1 G2:1'),
        },
      ],
    },
  },
  {
    trackId: 'birds',
    title: 'Птицы',
    artist: ARTIST,
    license: LICENSE,
    melody: {
      bpm: 120,
      repeats: 6,
      voices: [
        {
          waveform: 'sine',
          volume: 0.5,
          notes: parseNotation(
            'E6:0.25 G6:0.25 E6:0.25 -:0.75 D6:0.25 E6:0.25 -:1 G6:0.25 A6:0.25 G6:0.25 E6:0.25 -:1 C6:0.25 D6:0.25 -:0.5',
          ),
        },
        {
          waveform: 'sine',
          volume: 0.3,
          notes: parseNotation('C4:3 G3:3'),
        },
      ],
    },
  },
  {
    trackId: 'chimes',
    title: 'Колокольчики',
    artist: ARTIST,
    license: LICENSE,
    melody: {
      bpm: 72,
      repeats: 4,
      voices: [
        {
          waveform: 'bell',
          volume: 0.6,
          notes: parseNotation(
            'A5:0.5 E5:0.5 C6:1 B5:0.5 G5:0.5 E5:1 D5:0.5 E5:0.5 G5:0.5 A5:0.5 E5:2',
          ),
        },
        {
          waveform: 'bell',
          volume: 0.35,
          notes: parseNotation('A3:2 E3:2 G3:2 A3:2'),
        },
      ],
    },
  },
];
