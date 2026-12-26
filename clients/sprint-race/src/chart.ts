import { CHART_MAX_SPEED } from './constants';

export type ChartGuideInput = { label: string; speed: number; color?: string };

export type ChartGuide = { label: string; y: number; color?: string };

export type Chart = {
  line: string;
  area: string;
  peakX: number;
  peakY: number;
  lastX: number;
  lastY: number;
  guides: ChartGuide[];
};

type ChartBox = { width: number; height: number; top: number; totalPoints: number; guides?: ChartGuideInput[] };

export const getSpeedY = (speed: number, height: number, top: number): number =>
  top + (height - top) * (1 - Math.min(speed / CHART_MAX_SPEED, 1));

export const getChart = (samples: number[], box: ChartBox): Chart => {
  const step = box.width / Math.max(box.totalPoints - 1, 1);
  const points = samples.map((speed, index) => ({ x: index * step, y: getSpeedY(speed, box.height, box.top) }));
  const line = points.map((point, index) => (index === 0 ? 'M' : 'L') + point.x.toFixed(1) + ' ' + point.y.toFixed(1)).join(' ');
  const lastPoint = points.at(-1) ?? { x: 0, y: box.height };
  const peakIndex = samples.reduce((bestIndex, speed, index) => (speed > (samples.at(bestIndex) ?? 0) ? index : bestIndex), 0);
  const peakPoint = points.at(peakIndex) ?? lastPoint;
  return {
    line,
    area: points.length > 1 ? line + ' L' + lastPoint.x.toFixed(1) + ' ' + box.height + ' L0 ' + box.height + ' Z' : '',
    peakX: peakPoint.x,
    peakY: peakPoint.y,
    lastX: lastPoint.x,
    lastY: lastPoint.y,
    guides: (box.guides ?? []).map((guide) => ({ label: guide.label, y: getSpeedY(guide.speed, box.height, box.top), color: guide.color })),
  };
};
