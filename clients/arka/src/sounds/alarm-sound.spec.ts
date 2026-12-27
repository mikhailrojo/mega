import { describe, expect, it } from 'vitest';
import { getCatalogSounds, getOwnSoundTitle, getRenamedTitle, getSoundDurationLabel } from './alarm-sound';
import type { Track } from '../api/track';

const TRACK: Track = {
  trackId: 'birds',
  title: 'Птицы',
  titles: { ru: 'Птицы', et: 'Linnud', en: 'Birds' },
  artist: 'Ärka Originals',
  license: 'CC0',
  durationSeconds: 18,
  fileName: 'arka-birds.wav',
  audioPath: '/v1/apps/arka/tracks/birds/audio',
};

describe('getCatalogSounds', () => {
  it('uses the title in the chosen language', () => {
    expect(getCatalogSounds([TRACK], 'et').at(0)).toMatchObject({ soundId: 'birds', title: 'Linnud', isOwn: false });
  });

  it('falls back to the default title when the backend sends no translations', () => {
    expect(getCatalogSounds([{ ...TRACK, titles: undefined }], 'en').at(0)?.title).toBe('Птицы');
  });
});

describe('getOwnSoundTitle', () => {
  it('turns a file name into a readable title', () => {
    expect(getOwnSoundTitle('my_morning-song.mp3', 'Own')).toBe('my morning song');
    expect(getOwnSoundTitle('.m4a', 'Own')).toBe('Own');
  });
});

describe('getRenamedTitle', () => {
  it('trims the title and rejects an empty one', () => {
    expect(getRenamedTitle('  Morning goat  ')).toBe('Morning goat');
    expect(getRenamedTitle('   ')).toBeNull();
  });

  it('cuts a long title to 40 characters', () => {
    expect(getRenamedTitle('a'.repeat(50))).toHaveLength(40);
  });
});

describe('getSoundDurationLabel', () => {
  it('shows short sounds in seconds', () => {
    expect(getSoundDurationLabel(18.4, 'sec')).toBe('18 sec');
  });

  it('shows sounds of a minute and longer as m:ss', () => {
    expect(getSoundDurationLabel(60, 'sec')).toBe('1:00');
    expect(getSoundDurationLabel(245.2, 'sec')).toBe('4:05');
  });
});
