import { requireNativeModule } from 'expo';

type ArkaAudioImportModule = {
  convertToAlarmSound: (sourceUri: string, destinationUri: string, maxSeconds: number) => Promise<number>;
};

export const ArkaAudioImport = requireNativeModule<ArkaAudioImportModule>('ArkaAudioImport');
