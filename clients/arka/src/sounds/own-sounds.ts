import { Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import { randomUUID } from 'expo-crypto';
import { ArkaAudioImport } from '../../modules/arka-audio-import';
import { getSoundsDirectory } from './alarm-sounds';
import { getOwnSoundTitle } from './alarm-sound';
import type { AlarmSound } from './alarm-sound';
import { OWN_SOUND_MAX_SECONDS } from './recording';

const OWN_SOUNDS_FILE_NAME = 'own-sounds.json';
const OWN_SOUND_PREFIX = 'arka-own-';
const OWN_SOUND_EXTENSION = '.wav';
const IMPORTED_SOUND_MAX_SECONDS = Platform.OS === 'ios' ? OWN_SOUND_MAX_SECONDS : null;

export type PickedAudio = { uri: string; name: string };

const getOwnSoundsFile = (): File => new File(Paths.document, OWN_SOUNDS_FILE_NAME);

export const getOwnSounds = async (): Promise<AlarmSound[]> => {
  const ownSoundsFile = getOwnSoundsFile();
  return ownSoundsFile.exists ? JSON.parse(await ownSoundsFile.text()) : [];
};

const setOwnSounds = (ownSounds: AlarmSound[]): AlarmSound[] => {
  const ownSoundsFile = getOwnSoundsFile();
  if (!ownSoundsFile.exists) {
    ownSoundsFile.create();
  }
  ownSoundsFile.write(JSON.stringify(ownSounds));
  return ownSounds;
};

export const setOwnSoundImported = async (pickedAudio: PickedAudio, fallbackTitle: string): Promise<AlarmSound[]> => {
  const soundId = `${OWN_SOUND_PREFIX}${randomUUID()}`;
  const fileName = `${soundId}${OWN_SOUND_EXTENSION}`;
  const destination = new File(getSoundsDirectory(), fileName);
  const durationSeconds = await ArkaAudioImport.convertToAlarmSound(pickedAudio.uri, destination.uri, IMPORTED_SOUND_MAX_SECONDS);
  const ownSound: AlarmSound = {
    soundId,
    title: getOwnSoundTitle(pickedAudio.name, fallbackTitle),
    durationSeconds,
    fileName,
    audioPath: null,
    isOwn: true,
  };
  return setOwnSounds([...(await getOwnSounds()), ownSound]);
};

export const setOwnSoundRemoved = async (soundId: string): Promise<AlarmSound[]> => {
  const ownSounds = await getOwnSounds();
  const removedFiles = ownSounds
    .filter((ownSound) => ownSound.soundId === soundId)
    .map((ownSound) => new File(getSoundsDirectory(), ownSound.fileName))
    .filter((soundFile) => soundFile.exists);
  removedFiles.forEach((soundFile) => soundFile.delete());
  return setOwnSounds(ownSounds.filter((ownSound) => ownSound.soundId !== soundId));
};

export const setOwnSoundRenamed = async (soundId: string, title: string): Promise<AlarmSound[]> =>
  setOwnSounds((await getOwnSounds()).map((ownSound) => (ownSound.soundId === soundId ? { ...ownSound, title } : ownSound)));
