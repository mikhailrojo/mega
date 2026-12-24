import React, { createContext, useContext, useEffect, useState } from 'react';
import { DevSettings, I18nManager, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';
import * as Updates from 'expo-updates';

import {
  TRANSLATIONS,
  type Translations,
  type UiLanguage,
} from './translations';

const STORAGE_KEY = 'language';
const RTL_LANGUAGES: UiLanguage[] = ['ar'];
const DEFAULT_LANGUAGE: UiLanguage = 'en';

type LanguageContextValue = {
  language: UiLanguage;
  setLanguage: (language: UiLanguage) => void;
  t: Translations;
};

export const isUiLanguage = (
  value: string | null | undefined,
): value is UiLanguage => value === 'ru' || value === 'en' || value === 'ar';

const getDeviceLanguage = (): UiLanguage => {
  const code = Localization.getLocales()[0]?.languageCode;
  return isUiLanguage(code) ? code : DEFAULT_LANGUAGE;
};

const reloadApp = async () => {
  try {
    await Updates.reloadAsync();
  } catch {
    DevSettings.reload();
  }
};

const applyDirection = (language: UiLanguage) => {
  const shouldBeRtl = RTL_LANGUAGES.includes(language);
  if (Platform.OS === 'web' || shouldBeRtl === I18nManager.isRTL) {
    return;
  }
  I18nManager.allowRTL(shouldBeRtl);
  I18nManager.forceRTL(shouldBeRtl);
  reloadApp();
};

const LanguageContext = createContext<LanguageContextValue>({
  language: DEFAULT_LANGUAGE,
  setLanguage: () => {},
  t: TRANSLATIONS[DEFAULT_LANGUAGE],
});

export const LanguageProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [language, setLanguageState] = useState<UiLanguage | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      const initialLanguage = isUiLanguage(stored)
        ? stored
        : getDeviceLanguage();
      setLanguageState(initialLanguage);
      applyDirection(initialLanguage);
    });
  }, []);

  if (!language) {
    return null;
  }

  const setLanguage = (nextLanguage: UiLanguage) => {
    setLanguageState(nextLanguage);
    AsyncStorage.setItem(STORAGE_KEY, nextLanguage).then(() =>
      applyDirection(nextLanguage),
    );
  };

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, t: TRANSLATIONS[language] }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
