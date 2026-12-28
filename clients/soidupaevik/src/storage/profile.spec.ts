import { describe, expect, it, vi } from 'vitest';

vi.mock('expo-localization', () => ({ getLocales: () => [{ regionCode: 'EE' }] }));
vi.mock('./database', () => ({ getStoredValue: vi.fn(), setStoredValue: vi.fn() }));

const { getProfileFromStored } = await import('./profile');

const STORED = { driverName: 'Matti Virtanen', carPlate: 'ABC-123', companyName: 'Virtanen Oy', companyRegCode: '1234567-8', isOnboarded: true };

describe('getProfileFromStored', () => {
  it('treats an old official rate as official and keeps every other field', () => {
    expect(getProfileFromStored({ ...STORED, country: 'fi', ratePerKm: 0.55 }, 'ee')).toMatchObject({ ...STORED, country: 'fi', customRates: [] });
    expect(getProfileFromStored({ ...STORED, country: 'ee', ratePerKm: 0.5 }, 'ee').customRates).toEqual([]);
  });

  it('keeps another rate for all trips', () => {
    expect(getProfileFromStored({ ...STORED, country: 'ee', ratePerKm: 0.35 }, 'ee').customRates).toEqual([{ from: 0, ratePerKm: 0.35 }]);
  });

  it('does not carry the old field over and prefers the new one once it is saved', () => {
    expect(getProfileFromStored({ country: 'fi', ratePerKm: 0.55 }, 'ee')).not.toHaveProperty('ratePerKm');
    const customRates = [{ from: 1, ratePerKm: 0.7 }];
    expect(getProfileFromStored({ country: 'fi', customRates }, 'ee').customRates).toEqual(customRates);
  });

  it('starts a new profile with the country of the phone and the official rate', () => {
    expect(getProfileFromStored({}, 'fi')).toMatchObject({ country: 'fi', customRates: [], isOnboarded: false });
  });
});
