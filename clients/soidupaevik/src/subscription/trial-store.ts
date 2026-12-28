import { getRemoteAppConfig } from '../api/app-config';
import { getStoredValue, setStoredValue } from '../storage/database';
import { DEFAULT_TRIAL_DAYS } from './trial';

const TRIAL_STARTED_AT_KEY = 'trial-started-at';
const TRIAL_DAYS_KEY = 'trial-days';

export const getTrialStartedAt = (): Promise<number | null> => getStoredValue<number>(TRIAL_STARTED_AT_KEY);

export const setTrialStarted = async (now: number): Promise<undefined> => {
  if ((await getTrialStartedAt()) === null) {
    await setStoredValue(TRIAL_STARTED_AT_KEY, now);
  }
  return undefined;
};

export const getStoredTrialDays = async (): Promise<number> => (await getStoredValue<number>(TRIAL_DAYS_KEY)) ?? DEFAULT_TRIAL_DAYS;

export const getRefreshedTrialDays = async (): Promise<number> => {
  const config = await getRemoteAppConfig();
  if (config === null) {
    return getStoredTrialDays();
  }
  await setStoredValue(TRIAL_DAYS_KEY, config.trialDays);
  return config.trialDays;
};
