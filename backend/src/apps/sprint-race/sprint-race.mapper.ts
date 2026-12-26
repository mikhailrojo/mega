import { GROUP_CODE_DIGITS, GROUP_CODE_LENGTH } from './constants/sprint-race.constants.js';
import type { GroupOutput, StoredMember } from './domain/sprint-race.js';

export const getRandomGroupCode = (getRandom: () => number = Math.random): string =>
  Array.from({ length: GROUP_CODE_LENGTH }, () => GROUP_CODE_DIGITS.charAt(Math.floor(getRandom() * GROUP_CODE_DIGITS.length))).join('');

export const getGroupOutput = (code: string, members: StoredMember[], deviceUuid: string, now: Date): GroupOutput => ({
  code,
  members: members
    .map((member) => ({
      name: member.name,
      animalId: member.animalId,
      best: member.best,
      isRunning: member.runningUntil !== null && member.runningUntil > now,
      isMe: member.deviceUuid === deviceUuid,
    }))
    .sort((first, second) => (second.best ?? -1) - (first.best ?? -1)),
});
