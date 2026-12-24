import type { PriceZone } from '../domain/price-zone.js';
import type { SupportedCountry } from '../domain/snapshot.js';

export const VOOGRID_TIME_ZONE = 'Europe/Tallinn';
export const SNAPSHOT_TTL_MS = 5 * 60 * 1000;
export const REQUEST_TIMEOUT_MS = 15_000;
export const MILLISECONDS_IN_HOUR = 60 * 60 * 1000;
export const MILLISECONDS_IN_SECOND = 1000;
export const HISTORY_WINDOW_HOURS = 24;
export const PERCENT = 100;

export const HOME_COUNTRY: SupportedCountry = 'EE';
export const SUPPORTED_COUNTRIES: SupportedCountry[] = ['EE'];
export const COMPARISON_ZONE: PriceZone = 'FI';

export const ELERING_API_URL = 'https://dashboard.elering.ee/api';
export const NORD_POOL_API_URL = 'https://dataportal-api.nordpoolgroup.com/api/DayAheadPrices';
export const NORD_POOL_MARKET = 'DayAhead';
export const NORD_POOL_CURRENCY = 'EUR';
export const NORD_POOL_ENABLED = false;

export const ELERING_ZONE_KEYS: Partial<Record<PriceZone, string>> = {
  EE: 'ee',
  FI: 'fi',
  LV: 'lv',
  LT: 'lt',
};
export const NORD_POOL_ZONES: PriceZone[] = ['PL', 'SE3', 'SE4'];

export const SOURCE_ELERING = 'Elering';
export const SOURCE_NORD_POOL = 'Nord Pool';
