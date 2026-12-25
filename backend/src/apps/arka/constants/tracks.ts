import type { TrackDefinition } from '../domain/track.js';

const CC0_LICENSE = 'CC0';

export const TRACKS: TrackDefinition[] = [
  {
    trackId: 'rooster',
    titles: { ru: 'Петух', et: 'Kukk', en: 'Rooster' },
    artist: 'Joseph Sardin · BigSoundBank',
    license: CC0_LICENSE,
    source: {
      type: 'recording',
      durationSeconds: 21.1,
      sourceUrl: 'https://bigsoundbank.com/rooster-s0104.html',
    },
  },
  {
    trackId: 'screaming-goat',
    titles: { ru: 'Орущая коза', et: 'Karjuv kits', en: 'Screaming goat' },
    artist: 'shadeslayer99 · Freesound',
    license: CC0_LICENSE,
    source: {
      type: 'recording',
      durationSeconds: 21.5,
      sourceUrl: 'https://freesound.org/people/shadeslayer99/sounds/161194/',
    },
  },
];
