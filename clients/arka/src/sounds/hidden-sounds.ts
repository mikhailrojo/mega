import AsyncStorage from '@react-native-async-storage/async-storage';

const HIDDEN_SOUNDS_STORAGE_KEY = 'arka.hiddenSoundIds';

export const getHiddenSoundIds = async (): Promise<string[]> => {
  const storedValue = await AsyncStorage.getItem(HIDDEN_SOUNDS_STORAGE_KEY);
  return storedValue ? JSON.parse(storedValue) : [];
};

export const setSoundHidden = async (soundId: string): Promise<string[]> => {
  const hiddenSoundIds = [...new Set([...(await getHiddenSoundIds()), soundId])];
  await AsyncStorage.setItem(HIDDEN_SOUNDS_STORAGE_KEY, JSON.stringify(hiddenSoundIds));
  return hiddenSoundIds;
};
