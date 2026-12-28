import { describe, expect, it } from 'vitest';

import { getCarSuggestions, MAX_SUGGESTIONS } from './car-suggestions';

describe('getCarSuggestions', () => {
  it('returns nothing for queries shorter than two characters', () => {
    expect(getCarSuggestions('t')).toEqual([]);
    expect(getCarSuggestions(' ')).toEqual([]);
  });

  it('matches a make prefix and caps the list', () => {
    const suggestions = getCarSuggestions('toy');
    expect(suggestions.length).toBe(MAX_SUGGESTIONS);
    expect(suggestions.every((name) => name.startsWith('Toyota '))).toBe(true);
  });

  it('matches make and model words together', () => {
    expect(getCarSuggestions('toy cor').at(0)).toBe('Toyota Corolla');
  });

  it('matches a model prefix without the make', () => {
    expect(getCarSuggestions('rav')).toContain('Toyota RAV4');
    expect(getCarSuggestions('octavia').at(0)).toBe('Škoda Octavia');
  });

  it('ignores case and diacritics', () => {
    expect(getCarSuggestions('skoda oct')).toContain('Škoda Octavia');
    expect(getCarSuggestions('ŠKODA')).not.toEqual([]);
  });

  it('ranks names starting with the query above inner word matches', () => {
    const suggestions = getCarSuggestions('mi');
    expect(suggestions.every((name) => name.startsWith('Mini ') || name.startsWith('Mitsubishi '))).toBe(true);
    expect(suggestions).not.toContain('Nissan Micra');
  });

  it('hides a suggestion that equals what is already typed', () => {
    expect(getCarSuggestions('Toyota Corolla')).not.toContain('Toyota Corolla');
  });

  it('returns nothing when no car matches', () => {
    expect(getCarSuggestions('zzzz')).toEqual([]);
  });
});
