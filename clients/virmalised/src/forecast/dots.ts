import { COLORS } from '../constants/theme';
import { PERCENT } from '../constants/forecast';
import { getChanceLevel, type ChanceLevel } from './verdict';

const MIN_DOT_SIZE = 6;
const DOT_GROWTH = 16;

const DOT_COLORS: Record<ChanceLevel, string> = {
  likely: COLORS.likelyDot,
  maybe: COLORS.maybeDot,
  quiet: COLORS.quietDot,
};

export const getDotSize = (chance: number): number => Math.round(MIN_DOT_SIZE + (chance / PERCENT) * DOT_GROWTH);

export const getDotColor = (chance: number): string => DOT_COLORS[getChanceLevel(chance)];
