import AsyncStorage from '@react-native-async-storage/async-storage';

export type Run = { id: string; at: number; top: number; duration: number; samples: number[]; animalId?: string };

export type Profile = { onboarded: boolean; animalId: string; name: string; groupCode: string | null; runs: Run[] };

const STORAGE_KEY = 'sprint-race-profile-v1';

export const EMPTY_PROFILE: Profile = { onboarded: false, animalId: 'cat', name: '', groupCode: null, runs: [] };

export const getProfile = async (): Promise<Profile> => {
  const stored = await AsyncStorage.getItem(STORAGE_KEY).catch(() => null);
  if (!stored) {
    return EMPTY_PROFILE;
  }
  return { ...EMPTY_PROFILE, ...JSON.parse(stored) };
};

export const setProfile = async (profile: Profile): Promise<undefined> => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(profile)).catch(() => undefined);
  return undefined;
};
