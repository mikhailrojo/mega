import { describe, expect, it } from 'vitest';
import { getGroupOutput, getRandomGroupCode } from './sprint-race.mapper.js';

const NOW = new Date('2026-12-26T10:00:00Z');
const LATER = new Date('2026-12-26T10:01:00Z');
const EARLIER = new Date('2026-12-26T09:59:00Z');
const NO_LOOK = { hatId: null, glassesId: null, color: null };

describe('getGroupOutput', () => {
  it('sorts by best speed, puts runners without a run last and marks the caller', () => {
    const groupOutput = getGroupOutput(
      { code: 'fox-4821', ownerDeviceUuid: 'b', isClosed: true },
      [
        { deviceUuid: 'a', name: 'Гоша', animalId: 'frog', best: null, runningUntil: null },
        { deviceUuid: 'b', name: 'Маша', animalId: 'fox', hatId: 'crown', glassesId: null, color: '#D6ECFF', best: 24.6, runningUntil: LATER },
        { deviceUuid: 'c', name: 'Лиза', animalId: 'bunny', best: 21.4, runningUntil: EARLIER },
      ],
      'c',
      NOW,
    );
    expect(groupOutput).toEqual({
      code: 'fox-4821',
      isClosed: true,
      isOwner: false,
      members: [
        { name: 'Маша', animalId: 'fox', hatId: 'crown', glassesId: null, color: '#D6ECFF', best: 24.6, isRunning: true, isMe: false },
        { name: 'Лиза', animalId: 'bunny', ...NO_LOOK, best: 21.4, isRunning: false, isMe: true },
        { name: 'Гоша', animalId: 'frog', ...NO_LOOK, best: null, isRunning: false, isMe: false },
      ],
    });
  });
});

describe('getRandomGroupCode', () => {
  it('builds an animal with four digits', () => {
    expect(getRandomGroupCode(() => 0.42)).toBe('bear-4444');
  });
});
