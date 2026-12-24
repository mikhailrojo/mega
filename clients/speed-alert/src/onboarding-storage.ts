import AsyncStorage from '@react-native-async-storage/async-storage';

import { ONBOARDING_COMPLETED_STORAGE_KEY } from './constants';

const COMPLETED_VALUE = 'true';

export const getIsOnboardingCompleted = async (): Promise<boolean> =>
  (await AsyncStorage.getItem(ONBOARDING_COMPLETED_STORAGE_KEY)) === COMPLETED_VALUE;

export const setOnboardingCompleted = (): Promise<undefined> =>
  AsyncStorage.setItem(ONBOARDING_COMPLETED_STORAGE_KEY, COMPLETED_VALUE).then(() => undefined);
