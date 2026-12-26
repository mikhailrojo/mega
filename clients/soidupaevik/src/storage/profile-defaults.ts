import { DEFAULT_RATE_EUR_PER_KM } from '../constants';

export type TrackingMode = 'auto' | 'manual';

export type Profile = {
  driverName: string;
  carPlate: string;
  carModel: string;
  companyName: string;
  companyRegCode: string;
  ratePerKm: number;
  accountantEmail: string;
  mode: TrackingMode;
  isOnboarded: boolean;
};

export const EMPTY_PROFILE: Profile = {
  driverName: '',
  carPlate: '',
  carModel: '',
  companyName: '',
  companyRegCode: '',
  ratePerKm: DEFAULT_RATE_EUR_PER_KM,
  accountantEmail: '',
  mode: 'auto',
  isOnboarded: false,
};
