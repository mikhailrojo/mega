import { describe, expect, it } from 'vitest';

import { getGroupCode, getParsedGroupCode } from './group-code';

describe('group code', () => {
  it('splits an animal code into the animal and the digits', () => {
    expect(getParsedGroupCode('fox-4821')).toEqual({ animalId: 'fox', digits: '4821' });
    expect(getGroupCode('fox', '4821')).toBe('fox-4821');
  });

  it('keeps old digit-only codes working', () => {
    expect(getParsedGroupCode('7872')).toEqual({ animalId: null, digits: '7872' });
  });
});
