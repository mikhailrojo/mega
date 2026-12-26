import { describe, expect, it } from 'vitest';
import { getGroupOutput, getRandomGroupCode } from './sprint-race.mapper.js';

const NOW = new Date('2026-12-26T10:00:00Z');
const LATER = new Date('2026-12-26T10:01:00Z');
const EARLIER = new Date('2026-12-26T09:59:00Z');

describe('getGroupOutput', () => {
  it('sorts by best speed, puts runners without a run last and marks the caller', () => {
    const groupOutput = getGroupOutput(
      '4821',
      [
        { deviceUuid: 'a', name: 'Гоша', animalId: 'frog', best: null, runningUntil: null },
        { deviceUuid: 'b', name: 'Маша', animalId: 'fox', best: 24.6, runningUntil: LATER },
        { deviceUuid: 'c', name: 'Лиза', animalId: 'bunny', best: 21.4, runningUntil: EARLIER },
      ],
      'c',
      NOW,
    );
    expect(groupOutput).toEqual({
      code: '4821',
      members: [
        { name: 'Маша', animalId: 'fox', best: 24.6, isRunning: true, isMe: false },
        { name: 'Лиза', animalId: 'bunny', best: 21.4, isRunning: false, isMe: true },
        { name: 'Гоша', animalId: 'frog', best: null, isRunning: false, isMe: false },
      ],
    });
  });
});

describe('getRandomGroupCode', () => {
  it('builds a four digit code', () => {
    expect(getRandomGroupCode(() => 0.42)).toBe('4444');
  });
});
