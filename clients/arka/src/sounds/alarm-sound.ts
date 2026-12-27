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
const SECONDS_PER_MINUTE = 60;
const SECONDS_PART_LENGTH = 2;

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

export const getSoundDurationLabel = (durationSeconds: number, secondsLabel: string): string => {
  const wholeSeconds = Math.round(durationSeconds);
  if (wholeSeconds < SECONDS_PER_MINUTE) {
    return `${wholeSeconds} ${secondsLabel}`;
  }
  const minutes = Math.floor(wholeSeconds / SECONDS_PER_MINUTE);
  const seconds = String(wholeSeconds % SECONDS_PER_MINUTE).padStart(SECONDS_PART_LENGTH, '0');
  return `${minutes}:${seconds}`;
};
