import { PERCENT } from '../constants/gridvoog.constants.js';

export const getNormalizedPercents = (values: number[]): number[] => {
  const total = values.reduce((sum, value) => sum + Math.max(0, value), 0);
  if (total === 0) {
    return values.map(() => 0);
  }
  const roundedPercents = values.map((value) => Math.round((Math.max(0, value) / total) * PERCENT));
  const remainder = PERCENT - roundedPercents.reduce((sum, percent) => sum + percent, 0);
  const largestIndex = roundedPercents.reduce(
    (bestIndex, percent, index, percents) => (percent > (percents.at(bestIndex) ?? 0) ? index : bestIndex),
    0,
  );
  return roundedPercents.map((percent, index) => (index === largestIndex ? percent + remainder : percent));
};
