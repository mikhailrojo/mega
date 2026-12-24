import { describe, expect, it } from 'vitest';
import { getCountry, getResolvedLanguage, getStoredCountry, getStoredLanguagePreference } from './settings';

describe('language', () => {
  it('follows the device language when set to auto', () => {
    expect(getResolvedLanguage('auto', 'ru')).toBe('ru');
    expect(getResolvedLanguage('auto', 'et')).toBe('et');
  });

  it('falls back to English for other device languages', () => {
    expect(getResolvedLanguage('auto', 'de')).toBe('en');
    expect(getResolvedLanguage('auto', null)).toBe('en');
  });

  it('uses the chosen language over the device one', () => {
    expect(getResolvedLanguage('et', 'ru')).toBe('et');
  });
});

describe('country', () => {
  it('detects Estonia from the device region', () => {
    expect(getCountry('EE')).toBe('EE');
  });

  it('falls back to Estonia while other countries are not live', () => {
    expect(getCountry('LV')).toBe('EE');
    expect(getCountry('US')).toBe('EE');
  });
});

describe('stored values', () => {
  it('ignores unknown or not yet live values', () => {
    expect(getStoredCountry('LV')).toBeNull();
    expect(getStoredCountry('XX')).toBeNull();
    expect(getStoredLanguagePreference('de')).toBeNull();
  });

  it('restores valid values', () => {
    expect(getStoredCountry('EE')).toBe('EE');
    expect(getStoredLanguagePreference('auto')).toBe('auto');
  });
});
