import type { TrackDefinition } from '../domain/track.js';

const CC0_LICENSE = 'CC0';

export const TRACKS: TrackDefinition[] = [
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
  {
    trackId: 'evil-laugh',
    titles: { ru: 'Злодейский хохот', et: 'Kurjami naer', en: 'Evil laugh' },
    artist: 'timtube · Freesound',
    license: CC0_LICENSE,
    source: {
      type: 'recording',
      durationSeconds: 18.2,
      sourceUrl: 'https://freesound.org/people/timtube/sounds/169826/',
    },
  },
  {
    trackId: 'crazy-duck',
    titles: { ru: 'Бешеная утка', et: 'Hull part', en: 'Crazy duck' },
    artist: 'dumnezilla · Freesound',
    license: CC0_LICENSE,
    source: {
      type: 'recording',
      durationSeconds: 18.7,
      sourceUrl: 'https://freesound.org/people/dumnezilla/sounds/749445/',
    },
  },
];
