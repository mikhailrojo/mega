import { API_URL, APP_ID, APP_ID_HEADER, DEVICE_UUID_HEADER, HOME_COUNTRY } from '../constants/api';

export type PriceZone = 'EE' | 'FI' | 'LV' | 'LT' | 'PL' | 'SE3' | 'SE4';

export type BalanceEntry = {
  key: string;
  country: string;
  mw: number;
};

export type BorderFlow = {
  country: string;
  mw: number;
  direction: 'import' | 'export';
  links: { name: string; mw: number }[];
};

export type GridvoogSnapshot = {
  generatedAt: string;
  country: string;
  prices: {
    date: string;
    unit: 'EUR_MWH';
    averages: Partial<Record<PriceZone, number>>;
    hourly: Partial<Record<PriceZone, number[]>>;
    hours: string[];
    comparison: { zone: PriceZone; percent: number } | null;
    maxGap: { hour: string; home: number; neighbour: number; ratio: number } | null;
  };
  system: {
    timestamp: string;
    consumptionMw: number;
    productionMw: number;
    renewableMw: number;
    netImportMw: number;
  };
  flows: { timestamp: string; borders: BorderFlow[] };
  balance: { inflows: BalanceEntry[]; outflows: BalanceEntry[] };
  socket: { ownPercent: number; ownRenewablePercent: number; importPercent: number };
  last24h: { averageImportPercent: number };
  sources: string[];
};

export const getSnapshot = async (deviceUuid: string): Promise<GridvoogSnapshot> => {
  const response = await fetch(`${API_URL}/v1/apps/${APP_ID}/snapshot?country=${HOME_COUNTRY}`, {
    headers: { [APP_ID_HEADER]: APP_ID, [DEVICE_UUID_HEADER]: deviceUuid },
  });
  if (!response.ok) {
    throw new Error(`Snapshot request failed: ${response.status}`);
  }
  return response.json();
};
