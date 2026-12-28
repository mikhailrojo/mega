import { describe, expect, it } from 'vitest';

import { getAppendedLog, type LoggedEvent } from './log-buffer';
import { getDayKey, getPointsTodayAdded } from './points-counter';

describe('getAppendedLog', () => {
  it('keeps only the last 100 events', () => {
    const log: LoggedEvent[] = Array.from({ length: 100 }, (_, index) => ({ at: index, message: `event ${index}` }));
    const appended = getAppendedLog(log, { at: 100, message: 'new' });
    expect(appended).toHaveLength(100);
    expect(appended.at(0)?.at).toBe(1);
    expect(appended.at(-1)?.message).toBe('new');
  });
});

describe('getPointsTodayAdded', () => {
  const NOON = new Date(2026, 11, 27, 12).getTime();

  it('adds points within the same day', () => {
    expect(getPointsTodayAdded({ day: getDayKey(NOON), count: 5 }, getDayKey(NOON), 3)).toEqual({ day: getDayKey(NOON), count: 8 });
  });

  it('starts counting again on a new day', () => {
    const nextDay = getDayKey(NOON + 24 * 3600000);
    expect(getPointsTodayAdded({ day: getDayKey(NOON), count: 5 }, nextDay, 3)).toEqual({ day: nextDay, count: 3 });
  });
});
