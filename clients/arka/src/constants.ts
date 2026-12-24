import type { Weekday } from 'react-native-ios-alarmkit';

export const APP_ID = 'arka';
export const APP_ID_HEADER = 'x-app-id';
export const DEVICE_UUID_HEADER = 'device-uuid';
export const DEFAULT_API_URL = 'http://localhost:3100';
export const PRODUCTION_API_URL = 'https://mega.up.railway.app';
export const API_URL = __DEV__ ? (process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_API_URL) : PRODUCTION_API_URL;

export const DEFAULT_HOUR = 7;
export const DEFAULT_MINUTE = 30;
export const HOURS_PER_DAY = 24;
export const MINUTES_PER_HOUR = 60;
export const MINUTE_STEP = 5;

export const WEEKDAYS: Weekday[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export const COLORS = {
  background: '#0B0F2E',
  glass: 'rgba(255,255,255,0.10)',
  glassBorder: 'rgba(255,255,255,0.18)',
  ink: '#FFF8EC',
  muted: 'rgba(255,248,236,0.66)',
  sun: '#FF8A3D',
  warm: '#FFD27A',
  danger: '#FF8A8A',
};

export const FONTS = {
  display: 'Unbounded_800ExtraBold',
  heading: 'Unbounded_700Bold',
};
