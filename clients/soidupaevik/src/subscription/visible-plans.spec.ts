import { describe, expect, it } from 'vitest';

import { getChosenPlan, getVisiblePlans } from './visible-plans';

describe('getVisiblePlans', () => {
  it('shows every plan when the store returned nothing, e.g. offline', () => {
    expect(getVisiblePlans([])).toEqual(['year', 'month', 'lifetime']);
  });

  it('hides a plan the store no longer sells', () => {
    expect(getVisiblePlans(['month', 'year'])).toEqual(['year', 'month']);
  });
});

describe('getChosenPlan', () => {
  it('keeps the chosen plan while it is visible', () => {
    expect(getChosenPlan(['year', 'lifetime'], 'lifetime')).toBe('lifetime');
  });

  it('falls back to the first visible plan', () => {
    expect(getChosenPlan(['month'], 'year')).toBe('month');
  });
});
