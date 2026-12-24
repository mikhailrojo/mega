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

describe('getTrackOutput for recordings', () => {
  it('uses the recording duration and keeps all titles', () => {
    const recording = TRACKS.find((track) => track.trackId === 'mountain-king');
    expect(recording).toBeDefined();
    if (!recording) {
      return;
    }
    expect(getTrackOutput(recording)).toMatchObject({
      durationSeconds: 28,
      fileName: 'arka-mountain-king.wav',
      titles: { en: 'In the Hall of the Mountain King' },
      license: 'Public domain',
    });
  });
});
