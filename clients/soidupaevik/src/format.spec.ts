import { describe, expect, it } from 'vitest';
import { getEuroText, getGroupedNumber, getKmText } from './format';

describe('format', () => {
  it('groups thousands with a thin space', () => {
    expect(getGroupedNumber(45219)).toBe('45 219');
  });

  it('shows short distances with one decimal and long ones as integers', () => {
    expect(getKmText(12.44)).toBe('12,4');
    expect(getKmText(186.2)).toBe('186');
  });

  it('shows cents only when needed', () => {
    expect(getEuroText(550)).toBe('550');
    expect(getEuroText(6.2)).toBe('6,20');
  });
});
