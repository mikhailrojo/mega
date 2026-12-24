import { File, Paths } from 'expo-file-system';
import { randomUUID } from 'expo-crypto';

const DEVICE_UUID_FILE_NAME = 'device-uuid.txt';

export const getDeviceUuid = async (): Promise<string> => {
  const deviceUuidFile = new File(Paths.document, DEVICE_UUID_FILE_NAME);
  if (deviceUuidFile.exists) {
    return deviceUuidFile.text();
  }
  const deviceUuid = randomUUID();
  deviceUuidFile.create();
  deviceUuidFile.write(deviceUuid);
  return deviceUuid;
};
