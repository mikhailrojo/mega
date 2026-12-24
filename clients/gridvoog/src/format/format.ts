const EUR_MWH_PER_CENT_KWH = 10;
const DECIMAL_SEPARATOR = ',';
const PERCENT = 100;

export const getCents = (eurPerMwh: number): number => eurPerMwh / EUR_MWH_PER_CENT_KWH;

export const formatCents = (eurPerMwh: number): string =>
  getCents(eurPerMwh).toFixed(1).replace('.', DECIMAL_SEPARATOR);

export const formatSignedPercent = (percent: number): string => `${percent > 0 ? '+' : ''}${percent}%`;

export const getShare = (part: number, total: number): number => (total === 0 ? 0 : part / total);

export const getWidthPercent = (part: number, total: number): `${number}%` =>
  `${Math.round(getShare(part, total) * PERCENT)}%`;

export const formatClock = (isoTimestamp: string): string => {
  const moment = new Date(isoTimestamp);
  return `${String(moment.getHours()).padStart(2, '0')}:${String(moment.getMinutes()).padStart(2, '0')}`;
};
