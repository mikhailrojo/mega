import {
  MAX_SPEED_KMH,
  MEMBER_ANIMAL_IDS,
  MEMBER_COLORS,
  MEMBER_GLASSES_IDS,
  MEMBER_HAT_IDS,
  MEMBER_NAME_MAX_LENGTH,
} from './constants/sprint-race.constants.js';
import { SprintRaceErrorCode } from './constants/error-codes.js';
import type { MemberInput, MemberResult } from './domain/sprint-race.js';

const getName = (value: unknown): string | undefined => {
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmedName = value.trim().slice(0, MEMBER_NAME_MAX_LENGTH);
  return trimmedName === '' ? undefined : trimmedName;
};

const getListedValue = (value: unknown, allowedValues: string[]): string | null =>
  typeof value === 'string' && allowedValues.includes(value) ? value : null;

const getTop = (value: unknown): number | null | undefined => {
  if (value === undefined || value === null) {
    return null;
  }
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return undefined;
  }
  return Math.min(Math.round(value * 10) / 10, MAX_SPEED_KMH);
};

export const getMemberResult = (input: MemberInput): MemberResult => {
  const name = getName(input.name);
  if (!name) {
    return { errorCode: SprintRaceErrorCode.MEMBER_NAME_INVALID };
  }
  if (typeof input.animalId !== 'string' || !MEMBER_ANIMAL_IDS.includes(input.animalId)) {
    return { errorCode: SprintRaceErrorCode.MEMBER_ANIMAL_INVALID };
  }
  const top = getTop(input.top);
  if (top === undefined) {
    return { errorCode: SprintRaceErrorCode.MEMBER_SPEED_INVALID };
  }
  return {
    entry: {
      name,
      animalId: input.animalId,
      hatId: getListedValue(input.hatId, MEMBER_HAT_IDS),
      glassesId: getListedValue(input.glassesId, MEMBER_GLASSES_IDS),
      color: getListedValue(input.color, MEMBER_COLORS),
      isRunning: input.isRunning === true,
      top,
    },
  };
};
