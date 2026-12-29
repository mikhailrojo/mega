import { getIsEntitled, type Entitlement } from './entitlement';

export type AccessGate = 'entitled' | 'new' | 'trial' | 'locked';

export const DEFAULT_TRIAL_DAYS = 14;

const MS_PER_DAY = 86_400_000;

export const getTrialEndsAt = (trialStartedAt: number, trialDays: number): number => trialStartedAt + trialDays * MS_PER_DAY;

export const getTrialDaysLeft = (trialStartedAt: number, trialDays: number, now: number): number =>
  Math.max(0, Math.ceil((getTrialEndsAt(trialStartedAt, trialDays) - now) / MS_PER_DAY));

export const getAccessGate = (entitlement: Entitlement, trialStartedAt: number | null, trialDays: number, now: number): AccessGate => {
  if (getIsEntitled(entitlement, now)) {
    return 'entitled';
  }
  if (trialStartedAt === null) {
    return 'new';
  }
  return now < getTrialEndsAt(trialStartedAt, trialDays) ? 'trial' : 'locked';
};
