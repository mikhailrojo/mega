import { describe, expect, it } from 'vitest';

import { getLook } from './look-ids';

describe('getLook', () => {
  it('keeps a known hat, glasses and color', () => {
    expect(getLook({ hatId: 'crown', glassesId: 'heart', color: '#D6ECFF' })).toEqual({ hatId: 'crown', glassesId: 'heart', color: '#D6ECFF' });
  });

  it('drops unknown values from an old or newer app version', () => {
    expect(getLook({ hatId: 'helmet', glassesId: 3, color: 'red' })).toEqual({ hatId: null, glassesId: null, color: null });
  });

  it('treats a member without a look as plain', () => {
    expect(getLook({})).toEqual({ hatId: null, glassesId: null, color: null });
  });
});
