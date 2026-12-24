import { getMelodyDurationSeconds } from './audio/melody-renderer.js';
import type { TrackDefinition, TrackOutput, TrackSource } from './domain/track.js';
import { ARKA_APP_ID } from '../../apps-registry/apps-registry.constants.js';
import { API_PREFIX } from '../../common/constants/routes.js';

const TRACK_FILE_EXTENSION = 'wav';
const DURATION_PRECISION = 10;

export const getTrackFileName = (trackId: string): string =>
  `${ARKA_APP_ID}-${trackId}.${TRACK_FILE_EXTENSION}`;

export const getTrackAudioPath = (trackId: string): string =>
  `/${API_PREFIX}/apps/${ARKA_APP_ID}/tracks/${trackId}/audio`;

export const getSourceDurationSeconds = (source: TrackSource): number =>
  source.type === 'melody' ? getMelodyDurationSeconds(source.melody) : source.durationSeconds;

export const getTrackOutput = (track: TrackDefinition): TrackOutput => ({
  trackId: track.trackId,
  title: track.titles.ru,
  titles: track.titles,
  artist: track.artist,
  license: track.license,
  durationSeconds:
    Math.round(getSourceDurationSeconds(track.source) * DURATION_PRECISION) /
    DURATION_PRECISION,
  fileName: getTrackFileName(track.trackId),
  audioPath: getTrackAudioPath(track.trackId),
});
