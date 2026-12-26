import type { SprintRaceErrorCode } from '../constants/error-codes.js';

export type MemberInput = {
  name?: unknown;
  animalId?: unknown;
  isRunning?: unknown;
  top?: unknown;
};

export type MemberEntry = {
  name: string;
  animalId: string;
  isRunning: boolean;
  top: number | null;
};

export type MemberResult = { entry: MemberEntry } | { errorCode: SprintRaceErrorCode };

export type StoredMember = {
  deviceUuid: string;
  name: string;
  animalId: string;
  best: number | null;
  runningUntil: Date | null;
};

export type MemberOutput = {
  name: string;
  animalId: string;
  best: number | null;
  isRunning: boolean;
  isMe: boolean;
};

export type StoredGroup = {
  code: string;
  ownerDeviceUuid: string;
  isClosed: boolean;
};

export type GroupOutput = {
  code: string;
  isClosed: boolean;
  isOwner: boolean;
  members: MemberOutput[];
};
