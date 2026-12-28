import { describe, expect, it } from 'vitest';

import { COUNTRIES, type Country } from '../country/country';
import { getCountryStrings, LANGUAGES } from './strings';

const SAMPLE_ARGUMENT = '7';

const getTexts = (value: unknown): string[] => {
  if (typeof value === 'string') {
    return [value];
  }
  if (typeof value === 'function') {
    return getTexts(value(SAMPLE_ARGUMENT, SAMPLE_ARGUMENT));
  }
  if (Array.isArray(value)) {
    return value.flatMap(getTexts);
  }
  return typeof value === 'object' && value !== null ? Object.values(value).flatMap(getTexts) : [];
};

const FOREIGN_TERMS: Record<Country, RegExp> = {
  fi: /EMTA|OÜ|550|Tallinn|Tartu|123 ABC/,
  ee: /\bVero|\bOy\b|kilometrikorva|Y-tunnus|Helsinki|0,55|0\.55|ABC-123/,
};

const CASES = LANGUAGES.flatMap((language) => COUNTRIES.map((country) => ({ language, country })));

describe('getCountryStrings', () => {
  it.each(CASES)('has no terms of the other country in $language for $country', ({ language, country }) => {
    expect(getTexts(getCountryStrings(language, country)).filter((text) => FOREIGN_TERMS[country].test(text))).toEqual([]);
  });

  it.each(CASES)('has no empty text in $language for $country', ({ language, country }) => {
    expect(getTexts(getCountryStrings(language, country)).filter((text) => text.trim() === '')).toEqual([]);
  });

  it('puts the current Finnish rate into the welcome title', () => {
    expect(getCountryStrings('fi', 'fi').getWelcomeTitle('0,58 €')).toBe('0,58 € jokaisesta työkilometristä');
  });
});

describe('autostart instruction', () => {
  it.each(LANGUAGES)('uses the same menu names in the steps and in the pictures in %s', (language) => {
    const { autostartAutomation, autostartChoose, autostartRun, autostartAction, autostartLabels: labels } = getCountryStrings(language, 'ee');
    expect(autostartAutomation).toContain(`**${labels.automation}**`);
    expect(autostartChoose.focus).toContain(`**${labels.focusName}**`);
    expect([autostartRun.carplay, autostartRun.bluetooth].every((text) => text.includes(`**${labels.connected}**`) && text.includes(`**${labels.runImmediately}**`))).toBe(true);
    expect(autostartRun.focus).toContain(`**${labels.turnsOn}**`);
    expect(autostartAction).toContain(`**${labels.actionName}**`);
  });
});
