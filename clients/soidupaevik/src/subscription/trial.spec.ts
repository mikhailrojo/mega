import { describe, expect, it } from 'vitest';

import { EMPTY_ENTITLEMENT, type Entitlement } from './entitlement';
import { getAccessGate, getTrialDaysLeft } from './trial';

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 11, 28, 12);
const ACTIVE_YEAR: Entitlement = { plan: 'year', expiresAt: NOW + 30 * DAY, checkedAt: NOW };

describe('getAccessGate', () => {
  it('lets a subscriber in regardless of the trial', () => {
    expect(getAccessGate(ACTIVE_YEAR, NOW - 100 * DAY, 7, NOW)).toBe('entitled');
  });

  it('treats a user who never started the trial as new', () => {
    expect(getAccessGate(EMPTY_ENTITLEMENT, null, 7, NOW)).toBe('new');
  });

  it('keeps the trial open until the last day ends', () => {
    expect(getAccessGate(EMPTY_ENTITLEMENT, NOW - 6 * DAY, 7, NOW)).toBe('trial');
  });

  it('locks the app once the trial has run out', () => {
    expect(getAccessGate(EMPTY_ENTITLEMENT, NOW - 7 * DAY, 7, NOW)).toBe('locked');
  });

  it('follows a longer trial set remotely', () => {
    expect(getAccessGate(EMPTY_ENTITLEMENT, NOW - 10 * DAY, 14, NOW)).toBe('trial');
  });

  it('locks again when a subscription has expired', () => {
    const expired: Entitlement = { plan: 'month', expiresAt: NOW - DAY, checkedAt: NOW - 2 * DAY };
    expect(getAccessGate(expired, NOW - 30 * DAY, 7, NOW)).toBe('locked');
  });
});

describe('getTrialDaysLeft', () => {
  it('rounds partial days up', () => {
    expect(getTrialDaysLeft(NOW - 2.5 * DAY, 7, NOW)).toBe(5);
  });

  it('never goes below zero', () => {
    expect(getTrialDaysLeft(NOW - 20 * DAY, 7, NOW)).toBe(0);
  });
});
