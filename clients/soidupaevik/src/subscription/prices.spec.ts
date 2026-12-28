import { describe, expect, it } from 'vitest';

import { getCommaPrice, getDotPrice } from './prices';

describe('prices', () => {
  it('formats euro prices with a comma after the amount', () => {
    expect(getCommaPrice(39.99)).toBe('39,99 €');
    expect(getCommaPrice(29)).toBe('29 €');
  });

  it('formats euro prices with a dot and the sign in front', () => {
    expect(getDotPrice(39.99)).toBe('€39.99');
    expect(getDotPrice(29)).toBe('€29');
    expect(getDotPrice(2.42)).toBe('€2.42');
  });
});
