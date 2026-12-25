const HASH_MULTIPLIER = 31;
const HASH_MODULO = 2147483647;
const MINIMUM_BAR_HEIGHT = 0.25;
const BAR_HEIGHT_RANGE = 0.75;
const SEED_SCALE = 12.9898;
const NOISE_SCALE = 43758.5453;

export const TRACK_GRADIENTS: [string, string][] = [
  ['#FF8A3D', '#C2547A'],
  ['#7A5CFF', '#3B2A6E'],
  ['#2BB3A3', '#1E4F7A'],
  ['#FFD27A', '#FF8A3D'],
  ['#4F82F7', '#7A3F86'],
];

export const OWN_SOUND_GRADIENT: [string, string] = ['#E85D9E', '#5B3A8C'];

export const getStringHash = (value: string): number =>
  [...value].reduce(
    (hash, character) => (hash * HASH_MULTIPLIER + character.charCodeAt(0)) % HASH_MODULO,
    0,
  );

const getNoise = (seed: number): number => {
  const scaled = Math.sin(seed * SEED_SCALE) * NOISE_SCALE;
  return scaled - Math.floor(scaled);
};

export const getWaveformBars = (trackId: string, barCount: number): number[] => {
  const hash = getStringHash(trackId);
  return Array.from(
    { length: barCount },
    (_, barIndex) => MINIMUM_BAR_HEIGHT + BAR_HEIGHT_RANGE * getNoise(hash + barIndex),
  );
};

export const getSoundGradient = (soundId: string, isOwn: boolean): [string, string] =>
  isOwn ? OWN_SOUND_GRADIENT : (TRACK_GRADIENTS.at(getStringHash(soundId) % TRACK_GRADIENTS.length) ?? OWN_SOUND_GRADIENT);
