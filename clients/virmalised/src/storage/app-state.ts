import { File, Paths } from 'expo-file-system';

const APP_STATE_FILE_NAME = 'app-state.json';

export type AppState = {
  onboardingCompleted: boolean;
  notifiedNightDates: string[];
};

const DEFAULT_APP_STATE: AppState = {
  onboardingCompleted: false,
  notifiedNightDates: [],
};

const getAppStateFile = (): File => new File(Paths.document, APP_STATE_FILE_NAME);

export const getAppState = async (): Promise<AppState> => {
  const appStateFile = getAppStateFile();
  if (!appStateFile.exists) {
    return DEFAULT_APP_STATE;
  }
  const storedState: Partial<AppState> = JSON.parse(await appStateFile.text());
  return { ...DEFAULT_APP_STATE, ...storedState };
};

export const setAppState = async (changes: Partial<AppState>): Promise<AppState> => {
  const nextState = { ...(await getAppState()), ...changes };
  const appStateFile = getAppStateFile();
  if (!appStateFile.exists) {
    appStateFile.create();
  }
  appStateFile.write(JSON.stringify(nextState));
  return nextState;
};
