import { Platform } from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';
import { getApiUrl, getPlatformHeaders } from '../api/platform-api';
import type { AlarmSound } from './alarm-sound';

const LIBRARY_DIRECTORY_NAME = 'Library';
const SOUNDS_DIRECTORY_NAME = 'Sounds';
const IOS_PLATFORM = 'ios';

export const getSoundsDirectory = (): Directory =>
  Platform.OS === IOS_PLATFORM
    ? new Directory(Paths.document.parentDirectory, LIBRARY_DIRECTORY_NAME, SOUNDS_DIRECTORY_NAME)
    : new Directory(Paths.document, SOUNDS_DIRECTORY_NAME);

export const getSoundFile = (sound: AlarmSound): File => new File(getSoundsDirectory(), sound.fileName);

export const getIsSoundDownloaded = (sound: AlarmSound): boolean => getSoundFile(sound).exists;

export const setSoundDownloaded = async (sound: AlarmSound, deviceUuid: string): Promise<File> => {
  if (!sound.audioPath) {
    throw new Error('Sound has no remote audio');
  }
  const soundsDirectory = getSoundsDirectory();
  if (!soundsDirectory.exists) {
    soundsDirectory.create({ intermediates: true });
  }
  return File.downloadFileAsync(getApiUrl(sound.audioPath), getSoundFile(sound), {
    headers: getPlatformHeaders(deviceUuid),
    idempotent: true,
  });
};
