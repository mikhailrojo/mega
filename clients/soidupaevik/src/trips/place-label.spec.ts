import { describe, expect, it } from 'vitest';

import { getDistrictName, getPlaceLabels, type PlaceAddress } from './place-label';

const getAddress = (district: string | null, street: string | null, city: string | null = 'Tallinn'): PlaceAddress => ({ district, street, city });

describe('getDistrictName', () => {
  it('drops the Estonian district suffix and keeps other names', () => {
    expect(getDistrictName('Kesklinna linnaosa')).toBe('Kesklinn');
    expect(getDistrictName('Lasnamäe linnaosa')).toBe('Lasnamäe');
    expect(getDistrictName('Kamppi')).toBe('Kamppi');
  });
});

describe('getPlaceLabels', () => {
  it('uses districts when they differ', () => {
    expect(getPlaceLabels(getAddress('Kesklinna linnaosa', 'Narva maantee'), getAddress('Pirita linnaosa', 'Kloostri tee'), '?')).toEqual({ startLabel: 'Kesklinn', endLabel: 'Pirita' });
  });

  it('uses streets when both ends are in the same district', () => {
    expect(getPlaceLabels(getAddress('Kamppi', 'Runeberginkatu'), getAddress('Kamppi', 'Fredrikinkatu'), '?')).toEqual({ startLabel: 'Runeberginkatu', endLabel: 'Fredrikinkatu' });
  });

  it('keeps the district when a street is not known', () => {
    expect(getPlaceLabels(getAddress('Kamppi', 'Runeberginkatu'), getAddress('Kamppi', null), '?')).toEqual({ startLabel: 'Kamppi', endLabel: 'Kamppi' });
  });

  it('leaves a failed lookup empty and names an unknown place', () => {
    expect(getPlaceLabels(null, getAddress(null, null, null), 'Ei osoitetta')).toEqual({ startLabel: '', endLabel: 'Ei osoitetta' });
  });
});
