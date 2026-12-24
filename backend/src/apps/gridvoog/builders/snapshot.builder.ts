import { HOME_COUNTRY, MILLISECONDS_IN_SECOND } from '../constants/gridvoog.constants.js';
import type { SourceData } from '../domain/source-data.js';
import type { GridvoogSnapshot } from '../domain/snapshot.js';
import { getAverageImportPercent, getBalance, getBorderFlows, getSocket, getSystem } from './grid.js';
import { getPricesSnapshot } from './prices.js';

export const buildSnapshot = (sourceData: SourceData): GridvoogSnapshot => {
  const system = getSystem(sourceData.systemLatest);
  const borders = getBorderFlows(sourceData.crossBorderLatest);
  return {
    generatedAt: sourceData.generatedAt.toISOString(),
    country: HOME_COUNTRY,
    prices: getPricesSnapshot(sourceData.prices, sourceData.day),
    system,
    flows: {
      timestamp: new Date(sourceData.crossBorderLatest.timestamp * MILLISECONDS_IN_SECOND).toISOString(),
      borders,
    },
    balance: getBalance(system, borders),
    socket: getSocket(sourceData.systemLatest),
    last24h: { averageImportPercent: getAverageImportPercent(sourceData.systemHistory) },
    sources: sourceData.sources,
  };
};
