import { Directory, File, Paths } from 'expo-file-system';
import { getApiUrl, getPlatformHeaders } from '../api/platform-api';
import type { Track } from '../api/track';

const LIBRARY_DIRECTORY_NAME = 'Library';
const SOUNDS_DIRECTORY_NAME = 'Sounds';

const getSoundsDirectory = (): Directory =>
  new Directory(Paths.document.parentDirectory, LIBRARY_DIRECTORY_NAME, SOUNDS_DIRECTORY_NAME);

export const getSoundFile = (track: Track): File => new File(getSoundsDirectory(), track.fileName);

export const getIsSoundDownloaded = (track: Track): boolean => getSoundFile(track).exists;

export const setSoundDownloaded = async (track: Track, deviceUuid: string): Promise<File> => {
  const soundsDirectory = getSoundsDirectory();
  if (!soundsDirectory.exists) {
    soundsDirectory.create({ intermediates: true });
  }
  return File.downloadFileAsync(getApiUrl(track.audioPath), getSoundFile(track), {
    headers: getPlatformHeaders(deviceUuid),
    idempotent: true,
  });
};
