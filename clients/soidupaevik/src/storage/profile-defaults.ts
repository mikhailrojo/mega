import type { Country, CustomRate } from '../country/country';
import type { LanguageSetting } from '../i18n/strings';

export type Profile = {
  driverName: string;
  carPlate: string;
  carModel: string;
  companyName: string;
  companyRegCode: string;
  customRates: CustomRate[];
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
  customRates: [],
  country: 'ee',
  language: 'auto',
  isOnboarded: false,
};
