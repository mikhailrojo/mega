import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { setAppDataRefreshed, type StoredData, type SystemData } from './app-data';
import { EMPTY_PROFILE } from './storage/profile';

type LoadState = 'loading' | 'loaded' | 'failed';

export type AppData = StoredData & {
  system: SystemData | null;
  loadState: LoadState;
};

const INITIAL_DATA: AppData = { trips: [], profile: EMPTY_PROFILE, odometer: 0, system: null, loadState: 'loading' };

export const useAppData = (): AppData & { refresh: () => Promise<undefined> } => {
  const [appData, setAppData] = useState<AppData>(INITIAL_DATA);

  const refresh = useCallback(
    (): Promise<undefined> =>
      setAppDataRefreshed({
        onStored: (stored) => setAppData((current) => ({ ...current, ...stored, loadState: 'loaded' })),
        onSystem: (system) => setAppData((current) => ({ ...current, system })),
        onStorageFailed: () => setAppData((current) => (current.loadState === 'loaded' ? current : { ...current, loadState: 'failed' })),
      }),
    [],
  );

  useEffect(() => {
    void refresh();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void refresh();
      }
    });
    return () => subscription.remove();
  }, [refresh]);

  return { ...appData, refresh };
};
