import { MAX_SPEED_LIMIT_KMH, MIN_SPEED_LIMIT_KMH, SPEED_LIMIT_STEP_KMH } from '../constants';

export const RULER_TICK_WIDTH = 14;

export const RULER_VALUES = Array.from(
  { length: (MAX_SPEED_LIMIT_KMH - MIN_SPEED_LIMIT_KMH) / SPEED_LIMIT_STEP_KMH + 1 },
  (_, index) => MIN_SPEED_LIMIT_KMH + index * SPEED_LIMIT_STEP_KMH,
);

export const getRulerValue = (offsetX: number): number => {
  const steps = Math.round(offsetX / RULER_TICK_WIDTH);
  return Math.min(Math.max(MIN_SPEED_LIMIT_KMH + steps * SPEED_LIMIT_STEP_KMH, MIN_SPEED_LIMIT_KMH), MAX_SPEED_LIMIT_KMH);
};

export const getRulerOffset = (valueKmh: number): number => ((valueKmh - MIN_SPEED_LIMIT_KMH) / SPEED_LIMIT_STEP_KMH) * RULER_TICK_WIDTH;
