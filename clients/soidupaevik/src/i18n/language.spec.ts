import { describe, expect, it, vi } from 'vitest';

vi.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'et' }] }));

describe('getResolvedLanguage', () => {
  it('follows the phone language when set to auto', async () => {
    const { getResolvedLanguage } = await import('./language');
    expect(getResolvedLanguage('auto')).toBe('et');
  });

  it('keeps a language the person picked', async () => {
    const { getResolvedLanguage } = await import('./language');
    expect(getResolvedLanguage('ru')).toBe('ru');
  });
});
