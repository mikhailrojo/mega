import { HOURS_PER_DAY, MINUTES_PER_HOUR } from '../constants';
import type { AlarmTime } from '../alarms/alarm-format';

export type SkyColors = [string, string, string];

type SkyKeyframe = { minuteOfDay: number; colors: SkyColors };

const HEX_RADIX = 16;
const HEX_PAIR_LENGTH = 2;
const RED_OFFSET = 1;
const GREEN_OFFSET = 3;
const BLUE_OFFSET = 5;
const MINUTES_PER_DAY = HOURS_PER_DAY * MINUTES_PER_HOUR;
const SUNRISE_MINUTE = 6 * MINUTES_PER_HOUR;
const DAYLIGHT_MINUTES = 12 * MINUTES_PER_HOUR;

const NIGHT_COLORS: SkyColors = ['#070A1F', '#0E1238', '#1B1F4D'];

export const SKY_KEYFRAMES: SkyKeyframe[] = [
  { minuteOfDay: 0, colors: NIGHT_COLORS },
  { minuteOfDay: 5 * MINUTES_PER_HOUR, colors: ['#0E1238', '#2E2563', '#6B3B7A'] },
  { minuteOfDay: 6.5 * MINUTES_PER_HOUR, colors: ['#1E1A4F', '#7A3F86', '#FF8A3D'] },
  { minuteOfDay: 8 * MINUTES_PER_HOUR, colors: ['#3B6FD8', '#8FB8F0', '#FFD27A'] },
  { minuteOfDay: 12 * MINUTES_PER_HOUR, colors: ['#2F80ED', '#7DB7F5', '#CDE6FF'] },
  { minuteOfDay: 18 * MINUTES_PER_HOUR, colors: ['#2B2A6B', '#B04F7E', '#FF9A4D'] },
  { minuteOfDay: 21 * MINUTES_PER_HOUR, colors: ['#0B0F2E', '#1A1D52', '#2E2563'] },
  { minuteOfDay: MINUTES_PER_DAY, colors: NIGHT_COLORS },
];

const getHexChannel = (hexColor: string, offset: number): number =>
  parseInt(hexColor.slice(offset, offset + HEX_PAIR_LENGTH), HEX_RADIX);

const formatHexChannel = (channel: number): string =>
  Math.round(channel).toString(HEX_RADIX).padStart(HEX_PAIR_LENGTH, '0').toUpperCase();

export const getMixedColor = (fromColor: string, toColor: string, progress: number): string =>
  `#${[RED_OFFSET, GREEN_OFFSET, BLUE_OFFSET]
    .map((offset) => {
      const fromChannel = getHexChannel(fromColor, offset);
      return formatHexChannel(fromChannel + (getHexChannel(toColor, offset) - fromChannel) * progress);
    })
    .join('')}`;

export const getMinuteOfDay = ({ hour, minute }: AlarmTime): number =>
  hour * MINUTES_PER_HOUR + minute;

export const getSkyColors = (time: AlarmTime): SkyColors => {
  const minuteOfDay = getMinuteOfDay(time);
  const nextIndex = SKY_KEYFRAMES.findIndex((keyframe) => keyframe.minuteOfDay > minuteOfDay);
  const nextKeyframe = SKY_KEYFRAMES.at(nextIndex);
  const previousKeyframe = SKY_KEYFRAMES.at(nextIndex - 1);
  if (!nextKeyframe || !previousKeyframe) {
    return NIGHT_COLORS;
  }
  const progress =
    (minuteOfDay - previousKeyframe.minuteOfDay) /
    (nextKeyframe.minuteOfDay - previousKeyframe.minuteOfDay);
  const [topColor, middleColor, bottomColor] = previousKeyframe.colors.map((color, colorIndex) =>
    getMixedColor(color, nextKeyframe.colors[colorIndex] ?? color, progress),
  );
  return [topColor ?? NIGHT_COLORS[0], middleColor ?? NIGHT_COLORS[1], bottomColor ?? NIGHT_COLORS[2]];
};

export const getSunElevation = (time: AlarmTime): number =>
  Math.sin((Math.PI * (getMinuteOfDay(time) - SUNRISE_MINUTE)) / DAYLIGHT_MINUTES);

const STAR_SEED_SCALE = 78.233;
const STAR_NOISE_SCALE = 43758.5453;
const STAR_MINIMUM_SIZE = 1.5;
const STAR_SIZE_RANGE = 1.5;
const NIGHT_FADE_FACTOR = 1.5;
const DAY_GLOW_OFFSET = 0.25;

export type Star = { x: number; y: number; size: number };

const getStarNoise = (seed: number): number => {
  const scaled = Math.sin(seed * STAR_SEED_SCALE) * STAR_NOISE_SCALE;
  return scaled - Math.floor(scaled);
};

export const getStars = (starCount: number): Star[] =>
  Array.from({ length: starCount }, (_, starIndex) => ({
    x: getStarNoise(starIndex * 3 + 1),
    y: getStarNoise(starIndex * 3 + 2),
    size: STAR_MINIMUM_SIZE + STAR_SIZE_RANGE * getStarNoise(starIndex * 3 + 3),
  }));

const getClamped = (value: number): number => Math.min(1, Math.max(0, value));

export const getStarsOpacity = (sunElevation: number): number =>
  getClamped(-sunElevation * NIGHT_FADE_FACTOR);

export const getGlowOpacity = (sunElevation: number): number =>
  getClamped((sunElevation + DAY_GLOW_OFFSET) / DAY_GLOW_OFFSET);
