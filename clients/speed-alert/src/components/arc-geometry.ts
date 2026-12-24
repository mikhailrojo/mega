import { MAX_SPEED_LIMIT_KMH } from '../constants';

export const ARC_WIDTH = 300;
export const ARC_HEIGHT = 186;
const ARC_CENTER_X = 150;
const ARC_CENTER_Y = 160;
const ARC_RADIUS = 120;
const MIN_ARC_SHARE = 0.02;

const getArcPoint = (share: number): string => {
  const angle = Math.PI - share * Math.PI;
  const pointX = ARC_CENTER_X + ARC_RADIUS * Math.cos(angle);
  const pointY = ARC_CENTER_Y - ARC_RADIUS * Math.sin(angle);
  return `${pointX.toFixed(1)} ${pointY.toFixed(1)}`;
};

export const getArcPath = (share: number): string =>
  `M${getArcPoint(0)} A${ARC_RADIUS} ${ARC_RADIUS} 0 0 1 ${getArcPoint(share)}`;

export const TRACK_PATH = getArcPath(1);

export const getLimitShare = (limitKmh: number): number =>
  Math.min(Math.max(limitKmh / MAX_SPEED_LIMIT_KMH, MIN_ARC_SHARE), 1);
