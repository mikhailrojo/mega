import { describe, expect, it } from 'vitest';
import { getAppConfig } from './app-config.js';

describe('getAppConfig', () => {
  it('returns a positive whole number of trial days', () => {
    const { trialDays } = getAppConfig();
    expect(Number.isInteger(trialDays)).toBe(true);
    expect(trialDays).toBeGreaterThan(0);
  });
});
