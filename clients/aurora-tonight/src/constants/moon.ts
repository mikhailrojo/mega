export type MoonSpot = {
  x: number;
  y: number;
  radius: number;
};

export const MOON_MARIA: MoonSpot[] = [
  { x: -0.3, y: -0.25, radius: 0.3 },
  { x: 0.32, y: 0.12, radius: 0.22 },
  { x: -0.08, y: 0.45, radius: 0.17 },
];
export const MOON_MARIA_COLOR = '#B9B3A3';
export const MOON_MARIA_OPACITY = 0.55;
export const MOON_GLOW_SCALE = 1.9;
export const MOON_GLOW_OPACITY = 0.12;
