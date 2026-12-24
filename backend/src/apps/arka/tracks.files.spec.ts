import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TRACKS } from './constants/tracks.js';
import { getTrackFileName } from './tracks.mapper.js';

const TRACKS_DIRECTORY = join(__dirname, '..', '..', '..', 'assets', 'apps', 'arka', 'tracks');

describe('track audio files', () => {
  it('has a file in assets for every track in the catalog', () => {
    TRACKS.forEach((track) => {
      expect(existsSync(join(TRACKS_DIRECTORY, getTrackFileName(track.trackId)))).toBe(true);
    });
  });
});
