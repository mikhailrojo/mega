import { describe, expect, it } from 'vitest';

import { getDefaultCountry, getEnteredRate, getMigratedRates, getOfficialRate, getRateAt, getRatesWithChange, MONTHLY_LIMITS_EUR, type PayRule } from './country';

const getTime = (year: number, month: number, day: number, hour = 12): number => new Date(year, month, day, hour).getTime();
const FINLAND: PayRule = { country: 'fi', customRates: [] };
const NEW_YEAR_EVE = getTime(2026, 11, 31, 23);
const NEW_YEAR_DAY = getTime(2027, 0, 1, 1);

describe('getDefaultCountry', () => {
  it('picks Finland for a Finnish region and Estonia otherwise', () => {
    expect(getDefaultCountry('FI')).toBe('fi');
    expect(getDefaultCountry('EE')).toBe('ee');
    expect(getDefaultCountry(null)).toBe('ee');
  });
});

describe('MONTHLY_LIMITS_EUR', () => {
  it('has a monthly limit only in Estonia', () => {
    expect(MONTHLY_LIMITS_EUR).toEqual({ ee: 550, fi: null });
  });
});

describe('getOfficialRate', () => {
  it('knows the official rate of every year', () => {
    expect([2025, 2026, 2027].map((year) => getOfficialRate('fi', getTime(year, 5, 1)))).toEqual([0.59, 0.55, 0.58]);
    expect([2025, 2026, 2027].map((year) => getOfficialRate('ee', getTime(year, 5, 1)))).toEqual([0.5, 0.5, 0.5]);
  });

  it('uses the nearest known rate outside the known years', () => {
    expect(getOfficialRate('fi', getTime(2030, 0, 1))).toBe(0.58);
    expect(getOfficialRate('fi', getTime(2024, 0, 1))).toBe(0.59);
  });
});

describe('getRateAt', () => {
  it('switches the Finnish rate at New Year by itself', () => {
    expect(getRateAt(FINLAND, NEW_YEAR_EVE)).toBe(0.55);
    expect(getRateAt(FINLAND, NEW_YEAR_DAY)).toBe(0.58);
  });
});

describe('getRatesWithChange', () => {
  it('applies a rate from the day it is set and leaves older trips alone', () => {
    const customRates = getRatesWithChange(FINLAND, 0.7, getTime(2026, 11, 15));
    const rule: PayRule = { country: 'fi', customRates };
    expect(getRateAt(rule, getTime(2026, 11, 14))).toBe(0.55);
    expect(getRateAt(rule, getTime(2026, 11, 15, 8))).toBe(0.7);
    expect(getRateAt(rule, NEW_YEAR_DAY)).toBe(0.7);
  });

  it('goes back to the official rate, which then follows the calendar again', () => {
    const custom: PayRule = { country: 'fi', customRates: getRatesWithChange(FINLAND, 0.4, getTime(2026, 9, 1)) };
    const rule: PayRule = { country: 'fi', customRates: getRatesWithChange(custom, 0.55, getTime(2026, 11, 1)) };
    expect(getRateAt(rule, getTime(2026, 10, 1))).toBe(0.4);
    expect(getRateAt(rule, getTime(2026, 11, 2))).toBe(0.55);
    expect(getRateAt(rule, NEW_YEAR_DAY)).toBe(0.58);
  });

  it('keeps one entry when the rate changes twice in a day and none when nothing changes', () => {
    const first: PayRule = { country: 'ee', customRates: getRatesWithChange({ country: 'ee', customRates: [] }, 0.3, getTime(2026, 11, 1)) };
    expect(getRatesWithChange(first, 0.4, getTime(2026, 11, 1, 18))).toHaveLength(1);
    expect(getRatesWithChange(first, 0.5, getTime(2026, 11, 1, 18))).toEqual([]);
    expect(getRatesWithChange(first, 0.3, getTime(2026, 11, 9))).toBe(first.customRates);
  });
});

describe('getEnteredRate', () => {
  it('accepts sensible positive rates and rejects the rest', () => {
    expect(getEnteredRate('0,58')).toBe(0.58);
    expect(getEnteredRate(' 0.7 ')).toBe(0.7);
    expect(['', '0', '-1', 'abc', '55'].map(getEnteredRate)).toEqual([null, null, null, null, null]);
  });
});

describe('getMigratedRates', () => {
  it('turns a stored official rate into the official setting and keeps any other for all trips', () => {
    expect(getMigratedRates('fi', 0.55)).toEqual([]);
    expect(getMigratedRates('ee', 0.5)).toEqual([]);
    expect(getMigratedRates('ee', 0.35)).toEqual([{ from: 0, ratePerKm: 0.35 }]);
  });
});
