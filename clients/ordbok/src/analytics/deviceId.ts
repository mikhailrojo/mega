import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

const DEVICE_ID_KEY = 'deviceId';

const loadDeviceId = async (): Promise<string> => {
  const storedDeviceId = await AsyncStorage.getItem(DEVICE_ID_KEY);
  if (storedDeviceId) {
    return storedDeviceId;
  }
  const createdDeviceId = Crypto.randomUUID();
  await AsyncStorage.setItem(DEVICE_ID_KEY, createdDeviceId);
  return createdDeviceId;
};

export const deviceIdPromise = loadDeviceId();
