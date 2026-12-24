const DEFAULT_API_URL = 'http://localhost:3100';

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_API_URL;
export const APP_ID = 'gridvoog';
export const APP_ID_HEADER = 'x-app-id';
export const DEVICE_UUID_HEADER = 'device-uuid';
export const HOME_COUNTRY = 'EE';
export const SNAPSHOT_STALE_TIME_MS = 60_000;
export const SNAPSHOT_REFETCH_INTERVAL_MS = 5 * 60_000;
