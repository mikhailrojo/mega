import { GROUP_CODE_DIGITS, GROUP_CODE_LENGTH, MEMBER_ANIMAL_IDS } from './constants/sprint-race.constants.js';
import type { GroupOutput, StoredGroup, StoredMember } from './domain/sprint-race.js';

const getRandomItem = <Item>(items: Item[], getRandom: () => number): Item | undefined => items.at(Math.floor(getRandom() * items.length));

export const getRandomGroupCode = (getRandom: () => number = Math.random): string => {
  const animalId = getRandomItem(MEMBER_ANIMAL_IDS, getRandom) ?? MEMBER_ANIMAL_IDS.join('');
  const digits = Array.from({ length: GROUP_CODE_LENGTH }, () => getRandomItem([...GROUP_CODE_DIGITS], getRandom)).join('');
  return `${animalId}-${digits}`;
};

export const getGroupOutput = (group: StoredGroup, members: StoredMember[], deviceUuid: string, now: Date): GroupOutput => ({
  code: group.code,
  isClosed: group.isClosed === true,
  isOwner: group.ownerDeviceUuid === deviceUuid,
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
