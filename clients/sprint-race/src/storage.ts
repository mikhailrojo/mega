import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Language } from './i18n/language';
import { EMPTY_LOOK, getLook } from './looks';
import type { Look } from './looks';

export type Run = { id: string; at: number; top: number; duration: number; samples: number[]; animalId?: string };

export type Profile = {
  onboarded: boolean;
  animalId: string;
  name: string;
  groupCodes: string[];
  language: Language | null;
  look: Look;
  runs: Run[];
};

const STORAGE_KEY = 'sprint-race-profile-v1';

export const EMPTY_PROFILE: Profile = { onboarded: false, animalId: 'cat', name: '', groupCodes: [], language: null, look: EMPTY_LOOK, runs: [] };

export const getProfile = async (): Promise<Profile> => {
  const stored = await AsyncStorage.getItem(STORAGE_KEY).catch(() => null);
  if (!stored) {
    return EMPTY_PROFILE;
  }
  const parsed = JSON.parse(stored);
  const storedProfile: Profile = { ...EMPTY_PROFILE, ...parsed };
  const legacyGroupCode: unknown = parsed.groupCode;
  const groupCodes = typeof legacyGroupCode === 'string' && !storedProfile.groupCodes.includes(legacyGroupCode) ? [...storedProfile.groupCodes, legacyGroupCode] : storedProfile.groupCodes;
  return { ...storedProfile, groupCodes, look: getLook(storedProfile.look ?? {}), runs: storedProfile.runs.map((run) => ({ ...run, animalId: run.animalId ?? storedProfile.animalId })) };
};

export const setProfile = async (profile: Profile): Promise<undefined> => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(profile)).catch(() => undefined);
  return undefined;
};
