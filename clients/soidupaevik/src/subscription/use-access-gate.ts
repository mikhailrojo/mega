import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { getRefreshedEntitlement, getStoredEntitlement } from './store';
import { DEFAULT_TRIAL_DAYS, getAccessGate, type AccessGate } from './trial';
import { getRefreshedTrialDays, getStoredTrialDays, getTrialStartedAt, setTrialStarted } from './trial-store';

type AccessGateState = {
  gate: AccessGate;
  trialDays: number;
  isGateLoaded: boolean;
};

const ACTIVE_APP_STATE = 'active';
const INITIAL_STATE: AccessGateState = { gate: 'new', trialDays: DEFAULT_TRIAL_DAYS, isGateLoaded: false };

const getTrialStartedForUser = async (isOnboarded: boolean): Promise<number | null> => {
  if (isOnboarded) {
    await setTrialStarted(Date.now());
  }
  return getTrialStartedAt();
};

const getStoredGateState = async (isOnboarded: boolean): Promise<AccessGateState> => {
  const trialStartedAt = await getTrialStartedForUser(isOnboarded);
  const trialDays = await getStoredTrialDays();
  return { gate: getAccessGate(await getStoredEntitlement(), trialStartedAt, trialDays, Date.now()), trialDays, isGateLoaded: true };
};

const getRefreshedGateState = async (isOnboarded: boolean): Promise<AccessGateState> => {
  const trialStartedAt = await getTrialStartedForUser(isOnboarded);
  const [entitlement, trialDays] = await Promise.all([getRefreshedEntitlement(), getRefreshedTrialDays()]);
  return { gate: getAccessGate(entitlement, trialStartedAt, trialDays, Date.now()), trialDays, isGateLoaded: true };
};

export const useAccessGate = (isOnboarded: boolean): AccessGateState & { refreshGate: () => Promise<undefined> } => {
  const [state, setState] = useState<AccessGateState>(INITIAL_STATE);

  const refreshGate = useCallback(async (): Promise<undefined> => {
    setState(await getRefreshedGateState(isOnboarded));
    return undefined;
  }, [isOnboarded]);

  useEffect(() => {
    void getStoredGateState(isOnboarded)
      .then(setState)
      .then(() => getRefreshedGateState(isOnboarded))
      .then(setState);
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === ACTIVE_APP_STATE) {
        void getRefreshedGateState(isOnboarded).then(setState);
      }
    });
    return () => subscription.remove();
  }, [isOnboarded]);

  return { ...state, refreshGate };
};
