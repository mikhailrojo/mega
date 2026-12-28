import { COUNTRY_RULES, type Country } from '../country/country';
import type { LanguageSetting } from '../i18n/strings';

export type Profile = {
  driverName: string;
  carPlate: string;
  carModel: string;
  companyName: string;
  companyRegCode: string;
  ratePerKm: number;
  country: Country;
  language: LanguageSetting;
  isOnboarded: boolean;
};

export const EMPTY_PROFILE: Profile = {
  driverName: '',
  carPlate: '',
  carModel: '',
  companyName: '',
  companyRegCode: '',
  ratePerKm: COUNTRY_RULES.ee.ratePerKm,
  country: 'ee',
  language: 'auto',
  isOnboarded: false,
};
