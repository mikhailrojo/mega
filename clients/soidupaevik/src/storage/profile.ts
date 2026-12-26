import { getStoredValue, setStoredValue } from './database';
import { EMPTY_PROFILE, type Profile } from './profile-defaults';

export type { Profile, TrackingMode } from './profile-defaults';
export { EMPTY_PROFILE } from './profile-defaults';

const PROFILE_KEY = 'profile';
const ODOMETER_KEY = 'odometer';

export const getProfile = async (): Promise<Profile> => ({ ...EMPTY_PROFILE, ...((await getStoredValue<Profile>(PROFILE_KEY)) ?? {}) });

export const setProfile = (profile: Profile): Promise<undefined> => setStoredValue(PROFILE_KEY, profile);

export const getOdometer = async (): Promise<number> => (await getStoredValue<number>(ODOMETER_KEY)) ?? 0;

export const setOdometer = (odometer: number): Promise<undefined> => setStoredValue(ODOMETER_KEY, odometer);
