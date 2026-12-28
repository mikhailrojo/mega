import * as Localization from 'expo-localization';

import { getDefaultCountry, getMigratedRates, type Country } from '../country/country';
import { getStoredValue, setStoredValue } from './database';
import { EMPTY_PROFILE, type Profile } from './profile-defaults';

export type { Profile } from './profile-defaults';
export { EMPTY_PROFILE } from './profile-defaults';

const PROFILE_KEY = 'profile';
const ODOMETER_KEY = 'odometer';

type StoredProfile = Partial<Profile> & { ratePerKm?: number };

const getRegionCountry = (): Country => getDefaultCountry(Localization.getLocales().at(0)?.regionCode ?? null);

export const getProfileFromStored = (storedProfile: StoredProfile, regionCountry: Country): Profile => {
  const { ratePerKm, ...storedFields } = storedProfile;
  const country = storedFields.country ?? regionCountry;
  const customRates = ratePerKm === undefined ? [] : getMigratedRates(storedFields.country ?? 'ee', ratePerKm);
  return { ...EMPTY_PROFILE, country, customRates, ...storedFields };
};

export const getProfile = async (): Promise<Profile> => {
  const storedProfile = await getStoredValue<StoredProfile>(PROFILE_KEY);
  return getProfileFromStored(storedProfile ?? {}, getRegionCountry());
};

export const setProfile = (profile: Profile): Promise<undefined> => setStoredValue(PROFILE_KEY, profile);

export const getOdometer = async (): Promise<number> => (await getStoredValue<number>(ODOMETER_KEY)) ?? 0;

export const setOdometer = (odometer: number): Promise<undefined> => setStoredValue(ODOMETER_KEY, odometer);
