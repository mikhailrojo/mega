import type { Melody } from './melody.js';

export type TrackDefinition = {
  trackId: string;
  title: string;
  artist: string;
  license: string;
  melody: Melody;
};

export type TrackOutput = {
  trackId: string;
  title: string;
  artist: string;
  license: string;
  durationSeconds: number;
  fileName: string;
  audioPath: string;
};
