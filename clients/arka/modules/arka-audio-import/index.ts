import { requireNativeModule } from 'expo';

type ArkaAudioImportModule = {
  convertToAlarmSound: (sourceUri: string, destinationUri: string, maxSeconds: number | null) => Promise<number>;
};

export const ArkaAudioImport = requireNativeModule<ArkaAudioImportModule>('ArkaAudioImport');
