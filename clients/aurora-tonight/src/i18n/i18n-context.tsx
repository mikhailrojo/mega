import { createContext, useContext, type ReactNode } from 'react';
import { getLanguage, type Language, type LanguageCode } from './languages';

export type I18n = Language & {
  setLanguage: (code: LanguageCode) => void;
};

const I18nContext = createContext<I18n | undefined>(undefined);

type I18nProviderProps = {
  languageCode: LanguageCode;
  onLanguageChange: (code: LanguageCode) => void;
  children: ReactNode;
};

export const I18nProvider = ({ languageCode, onLanguageChange, children }: I18nProviderProps) => (
  <I18nContext.Provider value={{ ...getLanguage(languageCode), setLanguage: onLanguageChange }}>{children}</I18nContext.Provider>
);

export const useI18n = (): I18n => {
  const i18n = useContext(I18nContext);
  if (!i18n) {
    throw new Error('useI18n must be used inside I18nProvider');
  }
  return i18n;
};
