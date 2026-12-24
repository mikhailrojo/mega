import type { ZonePrices } from './price-zone.js';
import type { TallinnDay } from './tallinn-day.js';
import type { EleringCrossBorderPoint, EleringSystemPoint } from './source-responses.js';

export type SourceData = {
  generatedAt: Date;
  day: TallinnDay;
  prices: ZonePrices;
  systemLatest: EleringSystemPoint;
  systemHistory: EleringSystemPoint[];
  crossBorderLatest: EleringCrossBorderPoint;
  sources: string[];
};
