import AsyncStorage from '@react-native-async-storage/async-storage';

import type { InstalledDictionary } from './types';

const STORAGE_KEY = 'installedDictionary';

const isInstalledDictionary = (value: unknown): value is InstalledDictionary =>
  typeof value === 'object' &&
  value !== null &&
  'baseHash' in value &&
  typeof value.baseHash === 'string' &&
  'language' in value &&
  typeof value.language === 'string' &&
  'languageHash' in value &&
  typeof value.languageHash === 'string';

export const getInstalledDictionary =
  async (): Promise<InstalledDictionary | null> => {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : null;
    return isInstalledDictionary(parsed) ? parsed : null;
  };

export const setInstalledDictionary = (
  installed: InstalledDictionary,
): Promise<void> =>
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(installed));
