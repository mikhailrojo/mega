import { File, Paths } from 'expo-file-system';

const ALARM_LABELS_FILE_NAME = 'alarm-labels.json';

export type AlarmLabels = Record<string, string>;

const getAlarmLabelsFile = (): File => new File(Paths.document, ALARM_LABELS_FILE_NAME);

export const getAlarmLabels = async (): Promise<AlarmLabels> => {
  const alarmLabelsFile = getAlarmLabelsFile();
  return alarmLabelsFile.exists ? JSON.parse(await alarmLabelsFile.text()) : {};
};

export const setAlarmLabel = async (alarmId: string, trackTitle: string): Promise<AlarmLabels> => {
  const alarmLabels = { ...(await getAlarmLabels()), [alarmId]: trackTitle };
  const alarmLabelsFile = getAlarmLabelsFile();
  if (!alarmLabelsFile.exists) {
    alarmLabelsFile.create();
  }
  alarmLabelsFile.write(JSON.stringify(alarmLabels));
  return alarmLabels;
};
