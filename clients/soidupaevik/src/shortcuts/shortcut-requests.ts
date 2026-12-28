import type { ShortcutRequest } from '../../modules/shortcut-intents';

export const SHORTCUT_REQUEST_MAX_AGE_MS = 10 * 60 * 1000;

export type ShortcutRequestsSplit = {
  toHandle: ShortcutRequest[];
  expired: ShortcutRequest[];
};

export const getShortcutRequestsSplit = (requests: ShortcutRequest[], now: number, handledIds: string[]): ShortcutRequestsSplit =>
  [...requests]
    .filter((request) => !handledIds.includes(request.id))
    .sort((left, right) => left.requestedAt - right.requestedAt)
    .reduce<ShortcutRequestsSplit>(
      (split, request) =>
        now - request.requestedAt <= SHORTCUT_REQUEST_MAX_AGE_MS
          ? { ...split, toHandle: [...split.toHandle, request] }
          : { ...split, expired: [...split.expired, request] },
      { toHandle: [], expired: [] },
    );
