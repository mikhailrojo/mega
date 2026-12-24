export type Language = 'ru' | 'et' | 'en';
export type LanguagePreference = Language | 'auto';
export type ThemeName = 'light' | 'dark';
export type ThemePreference = ThemeName | 'auto';

export const LANGUAGES: Language[] = ['ru', 'et', 'en'];
export const LANGUAGE_PREFERENCES: LanguagePreference[] = ['auto', 'ru', 'et', 'en'];
export const THEME_PREFERENCES: ThemePreference[] = ['auto', 'light', 'dark'];
export const DEFAULT_LANGUAGE: Language = 'en';
const DARK_COLOR_SCHEME = 'dark';

export const getLanguage = (deviceLanguageCode: string | null | undefined): Language =>
  LANGUAGES.find((language) => language === deviceLanguageCode) ?? DEFAULT_LANGUAGE;

export const getResolvedLanguage = (
  preference: LanguagePreference,
  deviceLanguageCode: string | null | undefined,
): Language => (preference === 'auto' ? getLanguage(deviceLanguageCode) : preference);

export const getResolvedTheme = (preference: ThemePreference, systemColorScheme: string | null | undefined): ThemeName => {
  if (preference !== 'auto') {
    return preference;
  }
  return systemColorScheme === DARK_COLOR_SCHEME ? 'dark' : 'light';
};

export const getStoredLanguagePreference = (storedValue: string | null): LanguagePreference | null =>
  LANGUAGE_PREFERENCES.find((preference) => preference === storedValue) ?? null;

export const getStoredThemePreference = (storedValue: string | null): ThemePreference | null =>
  THEME_PREFERENCES.find((preference) => preference === storedValue) ?? null;
