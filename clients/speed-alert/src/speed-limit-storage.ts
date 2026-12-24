import AsyncStorage from '@react-native-async-storage/async-storage';

import { DEFAULT_SPEED_LIMIT_KMH, SPEED_LIMIT_STORAGE_KEY } from './constants';

export const getSpeedLimit = async (): Promise<number> => {
  const storedLimit = await AsyncStorage.getItem(SPEED_LIMIT_STORAGE_KEY);
  const parsedLimit = Number(storedLimit);
  if (storedLimit === null || !Number.isFinite(parsedLimit)) {
    return DEFAULT_SPEED_LIMIT_KMH;
  }
  return parsedLimit;
};

export const setSpeedLimit = (limitKmh: number): Promise<undefined> =>
  AsyncStorage.setItem(SPEED_LIMIT_STORAGE_KEY, String(limitKmh)).then(() => undefined);
