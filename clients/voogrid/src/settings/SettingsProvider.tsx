import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { STRINGS_BY_LANGUAGE } from '../i18n/strings';
import type { CountryCode, Language, Strings } from '../i18n/strings';
import { getCountry, getResolvedLanguage, getStoredCountry, getStoredLanguagePreference } from './settings';
import { ANALYTICS_EVENTS, track } from '../analytics/track';
import type { LanguagePreference } from './settings';

const COUNTRY_STORAGE_KEY = 'voogrid.country';
const LANGUAGE_STORAGE_KEY = 'voogrid.language';

type SettingsValue = {
  country: CountryCode;
  setCountry: (country: CountryCode) => void;
  languagePreference: LanguagePreference;
  setLanguagePreference: (preference: LanguagePreference) => void;
  language: Language;
};

const getDeviceLocale = () => getLocales().at(0);

const SettingsContext = createContext<SettingsValue | null>(null);

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [country, setCountryState] = useState<CountryCode>(() => getCountry(getDeviceLocale()?.regionCode));
  const [languagePreference, setLanguagePreferenceState] = useState<LanguagePreference>('auto');

  useEffect(() => {
    void AsyncStorage.multiGet([COUNTRY_STORAGE_KEY, LANGUAGE_STORAGE_KEY]).then(([[, storedCountry], [, storedLanguage]]) => {
      const restoredCountry = getStoredCountry(storedCountry);
      const restoredLanguage = getStoredLanguagePreference(storedLanguage);
      if (restoredCountry) {
        setCountryState(restoredCountry);
      }
      if (restoredLanguage) {
        setLanguagePreferenceState(restoredLanguage);
      }
    });
  }, []);

  const setCountry = (nextCountry: CountryCode) => {
    setCountryState(nextCountry);
    void AsyncStorage.setItem(COUNTRY_STORAGE_KEY, nextCountry);
    track(ANALYTICS_EVENTS.countryChanged, { country: nextCountry });
  };

  const setLanguagePreference = (preference: LanguagePreference) => {
    setLanguagePreferenceState(preference);
    void AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, preference);
    track(ANALYTICS_EVENTS.languageChanged, { language: preference });
  };

  return (
    <SettingsContext.Provider
      value={{
        country,
        setCountry,
        languagePreference,
        setLanguagePreference,
        language: getResolvedLanguage(languagePreference, getDeviceLocale()?.languageCode),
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
