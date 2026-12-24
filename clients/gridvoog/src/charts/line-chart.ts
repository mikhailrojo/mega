export type ChartBox = {
  width: number;
  height: number;
  top: number;
  maxValue: number;
};

export const getChartX = (index: number, count: number, width: number): number =>
  count <= 1 ? 0 : (index * width) / (count - 1);

export const getChartY = (value: number, box: ChartBox): number =>
  box.top + box.height - (Math.max(0, value) / box.maxValue) * box.height;

export const getPolylinePoints = (values: number[], box: ChartBox): string =>
  values
    .map((value, index) => `${getChartX(index, values.length, box.width).toFixed(1)},${getChartY(value, box).toFixed(1)}`)
    .join(' ');

export const getGapAreaPoints = (upper: number[], lower: number[], box: ChartBox): string =>
  [getPolylinePoints(upper, box), getPolylinePoints(lower, box).split(' ').reverse().join(' ')].join(' ');

export const getNiceMax = (values: number[], step: number): number =>
  Math.max(step, Math.ceil(Math.max(0, ...values) / step) * step);
