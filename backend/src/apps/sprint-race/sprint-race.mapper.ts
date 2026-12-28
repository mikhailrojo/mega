import { CODE_ANIMAL_IDS, GROUP_CODE_DIGITS, GROUP_CODE_LENGTH } from './constants/sprint-race.constants.js';
import type { GroupOutput, StoredGroup, StoredMember } from './domain/sprint-race.js';

const getRandomItem = <Item>(items: Item[], getRandom: () => number): Item | undefined => items.at(Math.floor(getRandom() * items.length));

export const getRandomGroupCode = (getRandom: () => number = Math.random): string => {
  const animalId = getRandomItem(CODE_ANIMAL_IDS, getRandom) ?? CODE_ANIMAL_IDS.join('');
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
      hatId: member.hatId ?? null,
      glassesId: member.glassesId ?? null,
      color: member.color ?? null,
      best: member.best,
      isRunning: member.runningUntil !== null && member.runningUntil > now,
      isMe: member.deviceUuid === deviceUuid,
    }))
    .sort((first, second) => (second.best ?? -1) - (first.best ?? -1)),
});
