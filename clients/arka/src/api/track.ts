import type { Language } from '../i18n/strings';

export type Track = {
  trackId: string;
  title: string;
  titles?: Record<Language, string>;
  artist: string;
  license: string;
  durationSeconds: number;
  fileName: string;
  audioPath: string;
};
