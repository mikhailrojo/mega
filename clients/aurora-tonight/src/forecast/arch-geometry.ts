export const ARCH_VIEW_WIDTH = 230;
export const ARCH_VIEW_HEIGHT = 290;
const ARCH_RADIUS = ARCH_VIEW_WIDTH / 2;
const CURVE_BASE = 248;
const CURVE_TOP = 100;
const CURVE_START_X = 32;
const CURVE_STEP_X = 27.67;
const LABEL_GAP = 16;
const LABEL_SIDE_PADDING = 8;
const LABEL_CHARACTER_WIDTH = 7.2;
const LABEL_EXTRA_WIDTH = 8;
const PERCENT = 100;
const FULL_TURN = 2 * Math.PI;
const HALF_PHASE = 0.5;

export type Point = {
  x: number;
  y: number;
};

export const getCurvePoints = (chances: number[]): Point[] =>
  chances.map((chance, index) => ({
    x: CURVE_START_X + index * CURVE_STEP_X,
    y: CURVE_BASE - ((CURVE_BASE - CURVE_TOP) * chance) / PERCENT,
  }));

const toFixed = (value: number): string => value.toFixed(1);

export const getCurvePath = (points: Point[]): string => {
  const firstPoint = points.at(0);
  const lastPoint = points.at(-1);
  if (!firstPoint || !lastPoint) {
    return '';
  }
  const segments = points.slice(1).map((point, index) => {
    const previousPoint = points.at(index) ?? point;
    const controlX = toFixed((previousPoint.x + point.x) / 2);
    return `C ${controlX} ${toFixed(previousPoint.y)}, ${controlX} ${toFixed(point.y)}, ${toFixed(point.x)} ${toFixed(point.y)}`;
  });
  return [`M0 ${toFixed(firstPoint.y)}`, `L${toFixed(firstPoint.x)} ${toFixed(firstPoint.y)}`, ...segments, `L${ARCH_VIEW_WIDTH} ${toFixed(lastPoint.y)}`].join(' ');
};

export const getAreaPath = (curvePath: string): string => `${curvePath} L${ARCH_VIEW_WIDTH} ${CURVE_BASE} L0 ${CURVE_BASE} Z`;

const getArchRange = (y: number): { left: number; right: number } => {
  if (y >= ARCH_RADIUS) {
    return { left: 0, right: ARCH_VIEW_WIDTH };
  }
  const halfWidth = Math.sqrt(ARCH_RADIUS * ARCH_RADIUS - (ARCH_RADIUS - y) ** 2);
  return { left: ARCH_RADIUS - halfWidth, right: ARCH_RADIUS + halfWidth };
};

export const getLabelPosition = (point: Point, text: string): Point => {
  const y = point.y - LABEL_GAP;
  const { left, right } = getArchRange(y - LABEL_SIDE_PADDING);
  const halfText = (text.length * LABEL_CHARACTER_WIDTH) / 2 + LABEL_EXTRA_WIDTH;
  return { x: Math.min(Math.max(point.x, left + halfText), right - halfText), y };
};

export const getMoonPath = (phase: number, centerX: number, centerY: number, radius: number): string => {
  const terminatorRadius = Math.abs(Math.cos(FULL_TURN * phase)) * radius;
  const isWaxing = phase < HALF_PHASE;
  const isCrescent = Math.cos(FULL_TURN * phase) > 0;
  const outerSweep = isWaxing ? 1 : 0;
  const innerSweep = isWaxing === isCrescent ? 0 : 1;
  const top = `${toFixed(centerX)} ${toFixed(centerY - radius)}`;
  const bottom = `${toFixed(centerX)} ${toFixed(centerY + radius)}`;
  return `M${top} A${radius} ${radius} 0 0 ${outerSweep} ${bottom} A${toFixed(terminatorRadius)} ${radius} 0 0 ${innerSweep} ${top} Z`;
};
