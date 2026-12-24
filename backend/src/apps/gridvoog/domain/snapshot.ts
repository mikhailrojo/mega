import type { PriceZone } from './price-zone.js';

export type SupportedCountry = 'EE';

export type FlowDirection = 'import' | 'export';

export type BorderLink = {
  name: string;
  mw: number;
};

export type BorderFlow = {
  country: string;
  mw: number;
  direction: FlowDirection;
  links: BorderLink[];
};

export type BalanceEntry = {
  key: string;
  country: string;
  mw: number;
};

export type PriceGap = {
  hour: string;
  home: number;
  neighbour: number;
  ratio: number;
};

export type PricesSnapshot = {
  date: string;
  unit: 'EUR_MWH';
  averages: Partial<Record<PriceZone, number>>;
  hourly: Partial<Record<PriceZone, number[]>>;
  hours: string[];
  comparison: {
    zone: PriceZone;
    percent: number;
  } | null;
  maxGap: PriceGap | null;
};

export type GridvoogSnapshot = {
  generatedAt: string;
  country: SupportedCountry;
  prices: PricesSnapshot;
  system: {
    timestamp: string;
    consumptionMw: number;
    productionMw: number;
    renewableMw: number;
    netImportMw: number;
  };
  flows: {
    timestamp: string;
    borders: BorderFlow[];
  };
  balance: {
    inflows: BalanceEntry[];
    outflows: BalanceEntry[];
  };
  socket: {
    ownPercent: number;
    ownRenewablePercent: number;
    importPercent: number;
  };
  last24h: {
    averageImportPercent: number;
  };
  sources: string[];
};
