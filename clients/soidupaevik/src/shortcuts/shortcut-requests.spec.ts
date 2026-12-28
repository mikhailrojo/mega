import { describe, expect, it } from 'vitest';

import type { ShortcutRequest } from '../../modules/shortcut-intents';
import { getShortcutRequestsSplit, SHORTCUT_REQUEST_MAX_AGE_MS } from './shortcut-requests';

const NOW = 1_800_000_000_000;

const getRequest = (id: string, action: ShortcutRequest['action'], ageMs: number): ShortcutRequest => ({ id, action, requestedAt: NOW - ageMs });

describe('getShortcutRequestsSplit', () => {
  it('handles recent requests oldest first', () => {
    const split = getShortcutRequestsSplit([getRequest('end', 'end', 1000), getRequest('start', 'start', 60_000)], NOW, []);
    expect(split.toHandle.map((request) => request.id)).toEqual(['start', 'end']);
    expect(split.expired).toEqual([]);
  });

  it('expires requests older than the limit', () => {
    const split = getShortcutRequestsSplit([getRequest('old', 'start', SHORTCUT_REQUEST_MAX_AGE_MS + 1), getRequest('fresh', 'end', 0)], NOW, []);
    expect(split.toHandle.map((request) => request.id)).toEqual(['fresh']);
    expect(split.expired.map((request) => request.id)).toEqual(['old']);
  });

  it('skips requests that are already being handled', () => {
    const split = getShortcutRequestsSplit([getRequest('busy', 'start', 0), getRequest('next', 'end', 0)], NOW, ['busy']);
    expect(split.toHandle.map((request) => request.id)).toEqual(['next']);
  });

  it('keeps a request exactly at the age limit', () => {
    const split = getShortcutRequestsSplit([getRequest('edge', 'start', SHORTCUT_REQUEST_MAX_AGE_MS)], NOW, []);
    expect(split.toHandle).toHaveLength(1);
  });
});
