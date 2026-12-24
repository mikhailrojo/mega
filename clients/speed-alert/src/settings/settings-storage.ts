import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';

import { LANGUAGE_STORAGE_KEY, THEME_STORAGE_KEY } from '../constants';
import { getResolvedLanguage, getStoredLanguagePreference, getStoredThemePreference } from './settings';
import type { Language, LanguagePreference, ThemePreference } from './settings';

export type StoredPreferences = {
  languagePreference: LanguagePreference | null;
  themePreference: ThemePreference | null;
};

export const getDeviceLanguageCode = (): string | null => getLocales().at(0)?.languageCode ?? null;

export const getDeviceRegionCode = (): string | null => getLocales().at(0)?.regionCode ?? null;

export const getStoredPreferences = async (): Promise<StoredPreferences> => {
  const [[, storedLanguage], [, storedTheme]] = await AsyncStorage.multiGet([LANGUAGE_STORAGE_KEY, THEME_STORAGE_KEY]);
  return {
    languagePreference: getStoredLanguagePreference(storedLanguage),
    themePreference: getStoredThemePreference(storedTheme),
  };
};

export const getStoredLanguage = async (): Promise<Language> => {
  const { languagePreference } = await getStoredPreferences();
  return getResolvedLanguage(languagePreference ?? 'auto', getDeviceLanguageCode());
};

export const setStoredLanguagePreference = (preference: LanguagePreference): Promise<undefined> =>
  AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, preference).then(() => undefined);

export const setStoredThemePreference = (preference: ThemePreference): Promise<undefined> =>
  AsyncStorage.setItem(THEME_STORAGE_KEY, preference).then(() => undefined);
