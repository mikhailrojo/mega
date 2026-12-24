const DEFAULT_API_URL = 'http://localhost:3100';
const PRODUCTION_API_URL = 'https://mega.up.railway.app';

export const API_URL = __DEV__ ? (process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_API_URL) : PRODUCTION_API_URL;
export const APP_ID = 'voogrid';
export const PRIVACY_POLICY_URL = 'https://voodgrid.netlify.app/privacy';
export const APP_ID_HEADER = 'x-app-id';
export const DEVICE_UUID_HEADER = 'device-uuid';
export const SNAPSHOT_STALE_TIME_MS = 60_000;
export const SNAPSHOT_REFETCH_INTERVAL_MS = 5 * 60_000;
