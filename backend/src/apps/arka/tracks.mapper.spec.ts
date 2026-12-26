import { describe, expect, it } from 'vitest';
import { getTrackOutput } from './tracks.mapper.js';
import { TRACKS } from './constants/tracks.js';

describe('getTrackOutput for recordings', () => {
  it('builds the file name and audio path and keeps the recording duration and titles', () => {
    const recording = TRACKS.find((track) => track.trackId === 'screaming-goat');
    expect(recording).toBeDefined();
    if (!recording) {
      return;
    }
    expect(getTrackOutput(recording)).toMatchObject({
      fileName: 'arka-screaming-goat.wav',
      audioPath: '/v1/apps/arka/tracks/screaming-goat/audio',
      durationSeconds: 21.5,
      titles: { en: 'Screaming goat' },
      license: 'CC0',
    });
  });
});
