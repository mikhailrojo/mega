import { describe, expect, it } from 'vitest';
import { getTrackOutput } from './tracks.mapper.js';
import { TRACKS } from './constants/tracks.js';

describe('getTrackOutput', () => {
  it('builds a unique file name and audio path for the first track', () => {
    const firstTrack = TRACKS.at(0);
    expect(firstTrack).toBeDefined();
    if (!firstTrack) {
      return;
    }
    expect(getTrackOutput(firstTrack)).toMatchObject({
      trackId: 'sunrise',
      fileName: 'arka-sunrise.wav',
      audioPath: '/v1/apps/arka/tracks/sunrise/audio',
      durationSeconds: 22.9,
    });
  });
});
