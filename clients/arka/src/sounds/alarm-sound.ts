import type { Track } from '../api/track';
import type { Language } from '../i18n/strings';

export type AlarmSound = {
  soundId: string;
  title: string;
  durationSeconds: number;
  fileName: string;
  audioPath: string | null;
  isOwn: boolean;
};

const FILE_EXTENSION_PATTERN = /\.[^.]+$/;
const SEPARATOR_PATTERN = /[_-]+/g;
export const MAX_TITLE_LENGTH = 40;

export const getCatalogSounds = (tracks: Track[], language: Language): AlarmSound[] =>
  tracks.map((track) => ({
    soundId: track.trackId,
    title: track.titles?.[language] ?? track.title,
    durationSeconds: track.durationSeconds,
    fileName: track.fileName,
    audioPath: track.audioPath,
    isOwn: false,
  }));

export const getOwnSoundTitle = (fileName: string, fallbackTitle: string): string => {
  const title = fileName.replace(FILE_EXTENSION_PATTERN, '').replace(SEPARATOR_PATTERN, ' ').trim();
  return title === '' ? fallbackTitle : title.slice(0, MAX_TITLE_LENGTH);
};

export const getRenamedTitle = (input: string): string | null => {
  const title = input.trim().slice(0, MAX_TITLE_LENGTH);
  return title === '' ? null : title;
};
