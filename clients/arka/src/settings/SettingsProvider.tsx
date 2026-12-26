import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { STRINGS_BY_LANGUAGE } from '../i18n/strings';
import type { Language, Strings } from '../i18n/strings';
import { getResolvedLanguage, getStoredLanguagePreference } from './settings';
import type { LanguagePreference } from './settings';
import { ANALYTICS_EVENTS, track } from '../analytics/track';

const LANGUAGE_STORAGE_KEY = 'arka.language';

type SettingsValue = {
  languagePreference: LanguagePreference;
  setLanguagePreference: (preference: LanguagePreference) => void;
  language: Language;
};

const SettingsContext = createContext<SettingsValue | null>(null);

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [languagePreference, setLanguagePreferenceState] = useState<LanguagePreference>('auto');

  useEffect(() => {
    void AsyncStorage.getItem(LANGUAGE_STORAGE_KEY).then((storedLanguage) => {
      const restoredLanguage = getStoredLanguagePreference(storedLanguage);
      if (restoredLanguage) {
        setLanguagePreferenceState(restoredLanguage);
      }
    });
  }, []);

  const setLanguagePreference = (preference: LanguagePreference) => {
    setLanguagePreferenceState(preference);
    void AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, preference);
    track(ANALYTICS_EVENTS.languageChanged, { language: preference });
  };

  return (
    <SettingsContext.Provider
      value={{
        languagePreference,
        setLanguagePreference,
        language: getResolvedLanguage(languagePreference, getLocales().at(0)?.languageCode),
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = (): SettingsValue => {
  const settings = useContext(SettingsContext);
  if (!settings) {
    throw new Error('useSettings must be used inside SettingsProvider');
  }
  return settings;
};

export const useStrings = (): Strings => STRINGS_BY_LANGUAGE[useSettings().language];
