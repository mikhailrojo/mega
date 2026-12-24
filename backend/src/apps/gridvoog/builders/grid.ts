import { HOME_COUNTRY, MILLISECONDS_IN_SECOND, PERCENT } from '../constants/gridvoog.constants.js';
import type { EleringCrossBorderPoint, EleringSystemPoint } from '../domain/source-responses.js';
import type { BalanceEntry, BorderFlow, GridvoogSnapshot } from '../domain/snapshot.js';
import { getNormalizedPercents } from './percent.js';

const KEY_OWN_PRODUCTION = 'ownProduction';
const KEY_DEMAND = 'demand';
const KEY_IMPORT = 'import';
const KEY_EXPORT = 'export';

type BorderDefinition = {
  country: string;
  getValue: (point: EleringCrossBorderPoint) => number | null;
  links: { name: string; getValue: (point: EleringCrossBorderPoint) => number | null }[];
};

const BORDERS: BorderDefinition[] = [
  {
    country: 'FI',
    getValue: (point) => point.finland,
    links: [
      { name: 'Estlink 1', getValue: (point) => point.estlink_1 },
      { name: 'Estlink 2', getValue: (point) => point.estlink_2 },
    ],
  },
  { country: 'LV', getValue: (point) => point.latvia, links: [] },
];

const toIsoString = (timestampSeconds: number): string =>
  new Date(timestampSeconds * MILLISECONDS_IN_SECOND).toISOString();

const getNetImportMw = (point: EleringSystemPoint): number => Math.max(0, -(point.system_balance ?? 0));

export const getSystem = (point: EleringSystemPoint): GridvoogSnapshot['system'] => ({
  timestamp: toIsoString(point.timestamp),
  consumptionMw: Math.round(point.consumption ?? 0),
  productionMw: Math.round(point.production ?? 0),
  renewableMw: Math.round(point.production_renewable ?? 0),
  netImportMw: Math.round(getNetImportMw(point)),
});

export const getBorderFlows = (point: EleringCrossBorderPoint): BorderFlow[] =>
  BORDERS.flatMap((border) => {
    const value = border.getValue(point);
    if (value === null || value === 0) {
      return [];
    }
    return [
      {
        country: border.country,
        mw: Math.round(Math.abs(value)),
        direction: value < 0 ? 'import' : 'export',
        links: border.links.flatMap((link) => {
          const linkValue = link.getValue(point);
          return linkValue === null ? [] : [{ name: link.name, mw: Math.round(Math.abs(linkValue)) }];
        }),
      },
    ];
  });

export const getBalance = (system: GridvoogSnapshot['system'], borders: BorderFlow[]): GridvoogSnapshot['balance'] => {
  const toEntry = (key: string) => (border: BorderFlow): BalanceEntry => ({ key, country: border.country, mw: border.mw });
  return {
    inflows: [
      { key: KEY_OWN_PRODUCTION, country: HOME_COUNTRY, mw: system.productionMw },
      ...borders.filter((border) => border.direction === 'import').map(toEntry(KEY_IMPORT)),
    ],
    outflows: [
      { key: KEY_DEMAND, country: HOME_COUNTRY, mw: system.consumptionMw },
      ...borders.filter((border) => border.direction === 'export').map(toEntry(KEY_EXPORT)),
    ],
  };
};

export const getSocket = (point: EleringSystemPoint): GridvoogSnapshot['socket'] => {
  const renewable = point.production_renewable ?? 0;
  const ownOther = Math.max(0, (point.production ?? 0) - renewable);
  const [ownPercent = 0, ownRenewablePercent = 0, importPercent = 0] = getNormalizedPercents([
    ownOther,
    renewable,
    getNetImportMw(point),
  ]);
  return { ownPercent, ownRenewablePercent, importPercent };
};

export const getAverageImportPercent = (history: EleringSystemPoint[]): number => {
  const totals = history
    .filter((point) => (point.consumption ?? 0) > 0)
    .reduce(
      (sums, point) => ({
        imported: sums.imported + getNetImportMw(point),
        consumed: sums.consumed + (point.consumption ?? 0),
      }),
      { imported: 0, consumed: 0 },
    );
  return totals.consumed === 0 ? 0 : Math.round((totals.imported / totals.consumed) * PERCENT);
};
