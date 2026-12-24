import { describe, expect, it } from 'vitest';
import type { ForecastNight } from '../api/forecast';
import { getChanceLevel, getVerdict } from './verdict';
import { formatChance, formatWeekday } from './format';

const TALLINN_TIME_ZONE = 'Europe/Tallinn';

const getNight = (date: string, chance: number, overrides: Partial<ForecastNight> = {}): ForecastNight => ({
  date,
  chance,
  confidence: 'forecast',
  isDark: true,
  windowStart: null,
  windowEnd: null,
  ...overrides,
});

const QUIET_WEEK = ['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30'].map((date) =>
  getNight(date, 3),
);

describe('getVerdict', () => {
  it('says yes with the local start time when tonight is likely', () => {
    const nights = [getNight('2026-12-24', 72, { windowStart: '2026-12-24T20:00:00.000Z' }), ...QUIET_WEEK.slice(1)];
    expect(getVerdict(nights, TALLINN_TIME_ZONE)).toEqual({ kind: 'yes', title: 'Yes, tonight.', subtitle: 'After 22:00. Look north.' });
  });

  it('says maybe for a middling chance', () => {
    expect(getVerdict([getNight('2026-12-24', 30), ...QUIET_WEEK.slice(1)]).kind).toBe('maybe');
  });

  it('points to the next better night when tonight is quiet', () => {
    const nights = QUIET_WEEK.map((night, index) => (index === 3 ? { ...night, chance: 25 } : night));
    expect(getVerdict(nights)).toEqual({ kind: 'later', title: 'Not tonight.', subtitle: 'Better chance on Sunday.' });
  });

  it('says not this week when every night is quiet', () => {
    expect(getVerdict(QUIET_WEEK).kind).toBe('quiet');
  });

  it('explains white nights instead of a zero', () => {
    expect(getVerdict([getNight('2026-06-21', 0, { isDark: false })]).kind).toBe('bright');
    expect(getVerdict([]).kind).toBe('bright');
  });
});

describe('formatting', () => {
  it('splits chances into three levels', () => {
    expect([10, 20, 49, 50].map(getChanceLevel)).toEqual(['quiet', 'maybe', 'maybe', 'likely']);
  });

  it('marks outlook nights as estimates', () => {
    expect(formatChance(12, true)).toBe('~12%');
    expect(formatChance(12, false)).toBe('12%');
  });

  it('names the weekday of a night', () => {
    expect(formatWeekday('2026-12-24', 'short')).toBe('Thu');
  });
});
