import { DEFAULT_RATE_EUR_PER_KM } from '../constants';
import type { LanguageSetting } from '../i18n/strings';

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
  language: LanguageSetting;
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
  language: 'auto',
  isOnboarded: false,
};
