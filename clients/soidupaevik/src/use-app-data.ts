import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { getTrips } from './storage/database';
import { EMPTY_PROFILE, getOdometer, getProfile, type Profile } from './storage/profile';
import { getIsBackgroundLocationGranted, getIsTracking, setTrackingStarted } from './tracking/tracking';
import type { Trip } from './trips/trip';
import { setMissingPlaceLabels, setStaleAutoTripClosed } from './trips/trip-service';

export type AppData = {
  trips: Trip[];
  profile: Profile;
  odometer: number;
  isTrackingHealthy: boolean;
  isLoaded: boolean;
};

const INITIAL_DATA: AppData = { trips: [], profile: EMPTY_PROFILE, odometer: 0, isTrackingHealthy: true, isLoaded: false };

const getTrackingHealth = async (profile: Profile): Promise<boolean> => {
  if (profile.mode === 'manual' || !profile.isOnboarded) {
    return true;
  }
  if (!(await getIsBackgroundLocationGranted())) {
    return false;
  }
  if (!(await getIsTracking())) {
    await setTrackingStarted();
  }
  return getIsTracking();
};

const getLoadedAppData = async (): Promise<AppData> => {
  await setStaleAutoTripClosed(Date.now());
  const profile = await getProfile();
  return { trips: await getTrips(), profile, odometer: await getOdometer(), isTrackingHealthy: await getTrackingHealth(profile), isLoaded: true };
};

const getLabeledAppData = async (): Promise<AppData> => {
  await setMissingPlaceLabels();
  return getLoadedAppData();
};

export const useAppData = (): AppData & { refresh: () => Promise<undefined> } => {
  const [appData, setAppData] = useState<AppData>(INITIAL_DATA);

  const refresh = useCallback(async (): Promise<undefined> => {
    setAppData(await getLoadedAppData());
    setAppData(await getLabeledAppData());
    return undefined;
  }, []);

  useEffect(() => {
    void getLoadedAppData()
      .then(setAppData)
      .then(getLabeledAppData)
      .then(setAppData);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void refresh();
      }
    });
    return () => subscription.remove();
  }, [refresh]);

  return { ...appData, refresh };
};
