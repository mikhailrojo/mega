import { describe, expect, it } from 'vitest';
import { getLanguage, getResolvedLanguage, getStoredLanguagePreference } from './settings';

describe('getLanguage', () => {
  it('uses a supported device language and falls back to English', () => {
    expect(getLanguage('et')).toBe('et');
    expect(getLanguage('de')).toBe('en');
    expect(getLanguage(null)).toBe('en');
  });
});

describe('getResolvedLanguage', () => {
  it('follows the device on auto and the choice otherwise', () => {
    expect(getResolvedLanguage('auto', 'ru')).toBe('ru');
    expect(getResolvedLanguage('et', 'ru')).toBe('et');
  });
});

describe('getStoredLanguagePreference', () => {
  it('accepts only known values', () => {
    expect(getStoredLanguagePreference('ru')).toBe('ru');
    expect(getStoredLanguagePreference('fr')).toBeNull();
    expect(getStoredLanguagePreference(null)).toBeNull();
  });
});
