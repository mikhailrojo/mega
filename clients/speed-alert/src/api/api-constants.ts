const DEFAULT_API_URL = 'http://localhost:3100';
const PRODUCTION_API_URL = 'https://mega.up.railway.app';

export const API_URL = __DEV__ ? (process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_API_URL) : PRODUCTION_API_URL;
export const APP_ID = 'speed-alert';
export const APP_ID_HEADER = 'x-app-id';
export const DEVICE_UUID_HEADER = 'device-uuid';
