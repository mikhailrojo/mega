import { createContext, use, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { ANALYTICS_EVENTS, track } from '../analytics/track';
import { STRINGS_BY_LANGUAGE } from '../i18n/strings';
import type { Strings } from '../i18n/strings';
import { PALETTES } from '../theme/palettes';
import type { Palette } from '../theme/palettes';
import { getResolvedLanguage, getResolvedTheme } from './settings';
import type { Language, LanguagePreference, ThemeName, ThemePreference } from './settings';
import {
  getDeviceLanguageCode,
  getStoredPreferences,
  setStoredLanguagePreference,
  setStoredThemePreference,
} from './settings-storage';

type SettingsValue = {
  languagePreference: LanguagePreference;
  setLanguagePreference: (preference: LanguagePreference) => void;
  themePreference: ThemePreference;
  setThemePreference: (preference: ThemePreference) => void;
  language: Language;
  themeName: ThemeName;
  palette: Palette;
  strings: Strings;
};

const SettingsContext = createContext<SettingsValue | null>(null);

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const systemColorScheme = useColorScheme();
  const [languagePreference, setLanguagePreferenceState] = useState<LanguagePreference>('auto');
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>('auto');

  useEffect(() => {
    void getStoredPreferences().then((storedPreferences) => {
      if (storedPreferences.languagePreference) {
        setLanguagePreferenceState(storedPreferences.languagePreference);
      }
      if (storedPreferences.themePreference) {
        setThemePreferenceState(storedPreferences.themePreference);
      }
    });
  }, []);

  const setLanguagePreference = (preference: LanguagePreference) => {
    setLanguagePreferenceState(preference);
    void setStoredLanguagePreference(preference);
    track(ANALYTICS_EVENTS.languageChanged, { language: preference });
  };

  const setThemePreference = (preference: ThemePreference) => {
    setThemePreferenceState(preference);
    void setStoredThemePreference(preference);
    track(ANALYTICS_EVENTS.themeChanged, { theme: preference });
  };

  const language = getResolvedLanguage(languagePreference, getDeviceLanguageCode());
  const themeName = getResolvedTheme(themePreference, systemColorScheme);

  return (
    <SettingsContext.Provider
      value={{
        languagePreference,
        setLanguagePreference,
        themePreference,
        setThemePreference,
        language,
        themeName,
        palette: PALETTES[themeName],
        strings: STRINGS_BY_LANGUAGE[language],
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = (): SettingsValue => {
  const settings = use(SettingsContext);
  if (!settings) {
    throw new Error('useSettings must be used inside SettingsProvider');
  }
  return settings;
};
