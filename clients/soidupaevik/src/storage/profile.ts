import * as Localization from 'expo-localization';

import { COUNTRY_RULES, getDefaultCountry } from '../country/country';
import { getStoredValue, setStoredValue } from './database';
import { EMPTY_PROFILE, type Profile } from './profile-defaults';

export type { Profile } from './profile-defaults';
export { EMPTY_PROFILE } from './profile-defaults';

const PROFILE_KEY = 'profile';
const ODOMETER_KEY = 'odometer';

const getRegionDefaults = (): Pick<Profile, 'country' | 'ratePerKm'> => {
  const country = getDefaultCountry(Localization.getLocales().at(0)?.regionCode ?? null);
  return { country, ratePerKm: COUNTRY_RULES[country].ratePerKm };
};

export const getProfile = async (): Promise<Profile> => {
  const storedProfile = await getStoredValue<Partial<Profile>>(PROFILE_KEY);
  if (storedProfile === null) {
    return { ...EMPTY_PROFILE, ...getRegionDefaults() };
  }
  return { ...EMPTY_PROFILE, country: getRegionDefaults().country, ...storedProfile };
};

export const setProfile = (profile: Profile): Promise<undefined> => setStoredValue(PROFILE_KEY, profile);

export const getOdometer = async (): Promise<number> => (await getStoredValue<number>(ODOMETER_KEY)) ?? 0;

export const setOdometer = (odometer: number): Promise<undefined> => setStoredValue(ODOMETER_KEY, odometer);
