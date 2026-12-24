import { describe, expect, it } from 'vitest';
import { getNextDate, getPreviousDate, getTallinnClock, getTallinnDay } from './tallinn-time.js';

describe('getTallinnDay', () => {
  it('starts the winter day at 22:00 UTC of the previous day', () => {
    const day = getTallinnDay(new Date('2026-12-24T10:55:00Z'));
    expect(day.date).toBe('2026-12-24');
    expect(new Date(day.startMs).toISOString()).toBe('2026-12-23T22:00:00.000Z');
    expect(new Date(day.endMs).toISOString()).toBe('2026-12-24T22:00:00.000Z');
  });

  it('uses the Tallinn date when UTC is still on the previous day', () => {
    expect(getTallinnDay(new Date('2026-12-23T22:30:00Z')).date).toBe('2026-12-24');
  });

  it('has 23 hours on the spring daylight saving day', () => {
    const day = getTallinnDay(new Date('2026-03-29T12:00:00Z'));
    expect((day.endMs - day.startMs) / 3_600_000).toBe(23);
  });

  it('starts the summer day at 21:00 UTC', () => {
    expect(new Date(getTallinnDay(new Date('2026-07-01T12:00:00Z')).startMs).toISOString()).toBe(
      '2026-06-30T21:00:00.000Z',
    );
  });
});

describe('date helpers', () => {
  it('moves across month and year borders', () => {
    expect(getNextDate('2026-12-31')).toBe('2027-01-01');
    expect(getPreviousDate('2026-03-01')).toBe('2026-02-28');
  });

  it('formats Tallinn clock time', () => {
    expect(getTallinnClock(Date.parse('2026-12-24T16:00:00Z'))).toBe('18:00');
  });
});
