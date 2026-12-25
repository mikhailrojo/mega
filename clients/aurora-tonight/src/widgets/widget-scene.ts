import { PERCENT } from '../constants/forecast';
import { getChanceLevel } from '../forecast/verdict';

export type ScenePoint = {
  x: number;
  y: number;
};

export const SMALL_WIDGET_SIZE = { width: 158, height: 158 };
export const MEDIUM_WIDGET_SIZE = { width: 338, height: 158 };

export const TREE_SIZES = [18, 26, 15, 30, 20, 24, 14, 28, 19, 23, 16, 27, 21, 15, 25, 18, 29, 17, 22, 26];
export const TREE_SPACING = -4;
export const SMALL_TREES_COUNT = 8;
export const MEDIUM_TREES_COUNT = 18;
export const TREE_SCALE = { x: 0.62, y: 1.25 };
export const GROUND_HEIGHT = 5;

export const STAR_POINTS: ScenePoint[] = [
  { x: 22, y: 18 },
  { x: 64, y: 40 },
  { x: 108, y: 12 },
  { x: 140, y: 64 },
  { x: 182, y: 24 },
  { x: 214, y: 58 },
  { x: 252, y: 16 },
  { x: 296, y: 44 },
  { x: 40, y: 76 },
  { x: 318, y: 82 },
];

export const RAY_PATTERN = [0.7, 0.9, 0.6, 1, 0.8, 0.65, 0.95, 0.75, 0.85, 0.6, 0.9, 0.7, 1, 0.8, 0.65, 0.9, 0.75, 0.6, 0.85, 0.95];
export const RAY_WIDTH = 6;
export const RAY_SPACING = 3;
export const RAY_BLUR = 4;
export const RAY_ROTATION = -6;
export const RAY_BOTTOM = 18;
export const SMALL_RAYS_COUNT = 15;
export const MEDIUM_RAYS_START = 150;

const QUIET_AURORA_OPACITY = 0.18;
const MIN_AURORA_OPACITY = 0.3;
const AURORA_OPACITY_GROWTH = 0.6;
const DECIMALS = 2;
const HALF_PHASE = 0.5;
const FULL_TURN = 2 * Math.PI;
const MOON_DIAMETER_IN_RADII = 2;
const MAX_RAY_HEIGHT = 110;
const QUIET_RAY_INTENSITY = 0.3;
const MIN_RAY_INTENSITY = 0.4;
const RAY_INTENSITY_GROWTH = 0.6;

export const getAuroraOpacity = (chance: number): number =>
  getChanceLevel(chance) === 'quiet'
    ? QUIET_AURORA_OPACITY
    : Number((MIN_AURORA_OPACITY + (chance / PERCENT) * AURORA_OPACITY_GROWTH).toFixed(DECIMALS));

const getRayIntensity = (chance: number): number =>
  getChanceLevel(chance) === 'quiet' ? QUIET_RAY_INTENSITY : MIN_RAY_INTENSITY + (chance / PERCENT) * RAY_INTENSITY_GROWTH;

export const getRayHeights = (chance: number): number[] =>
  RAY_PATTERN.map((share) => Math.round(MAX_RAY_HEIGHT * share * getRayIntensity(chance)));

export const getMoonShadowShift = (moonPhase: number): number => {
  const illumination = (1 - Math.cos(FULL_TURN * moonPhase)) / 2;
  const direction = moonPhase < HALF_PHASE ? -1 : 1;
  return Number((direction * MOON_DIAMETER_IN_RADII * illumination).toFixed(DECIMALS));
};
