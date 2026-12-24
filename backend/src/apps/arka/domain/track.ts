import type { Melody } from './melody.js';

export type TrackLanguage = 'ru' | 'et' | 'en';

export type TrackTitles = Record<TrackLanguage, string>;

export type TrackSource =
  | { type: 'melody'; melody: Melody }
  | { type: 'recording'; durationSeconds: number; sourceUrl: string };

export type TrackDefinition = {
  trackId: string;
  titles: TrackTitles;
  artist: string;
  license: string;
  source: TrackSource;
};

export type TrackOutput = {
  trackId: string;
  title: string;
  titles: TrackTitles;
  artist: string;
  license: string;
  durationSeconds: number;
  fileName: string;
  audioPath: string;
};
