import { describe, expect, it } from 'vitest';

import {
  getLanguage,
  getResolvedLanguage,
  getResolvedTheme,
  getStoredLanguagePreference,
  getStoredThemePreference,
} from './settings';

describe('getLanguage', () => {
  it('uses a supported device language', () => {
    expect(getLanguage('et')).toBe('et');
  });

  it('falls back to English for an unsupported or missing language', () => {
    expect(getLanguage('de')).toBe('en');
    expect(getLanguage(null)).toBe('en');
  });
});

describe('getResolvedLanguage', () => {
  it('follows the device when set to auto', () => {
    expect(getResolvedLanguage('auto', 'ru')).toBe('ru');
  });

  it('keeps an explicit choice over the device language', () => {
    expect(getResolvedLanguage('et', 'ru')).toBe('et');
  });
});

describe('getResolvedTheme', () => {
  it('follows the system scheme when set to auto', () => {
    expect(getResolvedTheme('auto', 'dark')).toBe('dark');
    expect(getResolvedTheme('auto', 'light')).toBe('light');
  });

  it('uses light when the system scheme is unknown', () => {
    expect(getResolvedTheme('auto', null)).toBe('light');
  });

  it('keeps an explicit choice over the system scheme', () => {
    expect(getResolvedTheme('light', 'dark')).toBe('light');
    expect(getResolvedTheme('dark', 'light')).toBe('dark');
  });
});

describe('stored preferences', () => {
  it('restores only known values', () => {
    expect(getStoredLanguagePreference('ru')).toBe('ru');
    expect(getStoredLanguagePreference('fr')).toBeNull();
    expect(getStoredThemePreference('dark')).toBe('dark');
    expect(getStoredThemePreference(null)).toBeNull();
  });
});
