import { describe, expect, it } from 'vitest';

import { getRulerOffset, getRulerValue, RULER_TICK_WIDTH, RULER_VALUES } from './limit-ruler-geometry';

describe('limit ruler geometry', () => {
  it('covers every km/h from 0 to 200', () => {
    expect(RULER_VALUES.at(0)).toBe(0);
    expect(RULER_VALUES.at(-1)).toBe(200);
    expect(RULER_VALUES).toHaveLength(201);
  });

  it('snaps the scroll offset to the nearest km/h', () => {
    expect(getRulerValue(RULER_TICK_WIDTH * 42 + 3)).toBe(42);
    expect(getRulerValue(RULER_TICK_WIDTH * 42 - 3)).toBe(42);
  });

  it('stays within the range when overscrolling', () => {
    expect(getRulerValue(-100)).toBe(0);
    expect(getRulerValue(RULER_TICK_WIDTH * 500)).toBe(200);
  });

  it('turns a value back into its offset', () => {
    expect(getRulerValue(getRulerOffset(73))).toBe(73);
  });
});
