import type { SprintRaceErrorCode } from '../constants/error-codes.js';

export type MemberInput = {
  name?: unknown;
  animalId?: unknown;
  hatId?: unknown;
  glassesId?: unknown;
  color?: unknown;
  isRunning?: unknown;
  top?: unknown;
};

export type MemberLook = {
  hatId: string | null;
  glassesId: string | null;
  color: string | null;
};

export type MemberEntry = MemberLook & {
  name: string;
  animalId: string;
  isRunning: boolean;
  top: number | null;
};

export type MemberResult = { entry: MemberEntry } | { errorCode: SprintRaceErrorCode };

export type StoredMember = Partial<MemberLook> & {
  deviceUuid: string;
  name: string;
  animalId: string;
  best: number | null;
  runningUntil: Date | null;
};

export type MemberOutput = MemberLook & {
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
