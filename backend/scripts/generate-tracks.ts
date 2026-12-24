import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { TRACKS } from '../src/apps/arka/constants/tracks.js';
import { renderMelody, getMelodyDurationSeconds } from '../src/apps/arka/audio/melody-renderer.js';
import { encodeWav } from '../src/apps/arka/audio/wav-encoder.js';
import { SAMPLE_RATE } from '../src/apps/arka/audio/audio.constants.js';
import { getTrackFileName } from '../src/apps/arka/tracks.mapper.js';

const OUTPUT_DIRECTORY = join(__dirname, '..', 'assets', 'apps', 'arka', 'tracks');

mkdirSync(OUTPUT_DIRECTORY, { recursive: true });

TRACKS.forEach((track) => {
  if (track.source.type !== 'melody') {
    return;
  }
  const fileName = getTrackFileName(track.trackId);
  writeFileSync(
    join(OUTPUT_DIRECTORY, fileName),
    encodeWav(renderMelody(track.source.melody, SAMPLE_RATE), SAMPLE_RATE),
  );
  console.log(`${fileName}: ${getMelodyDurationSeconds(track.source.melody).toFixed(1)}s`);
});
