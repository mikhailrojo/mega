import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { getIsNotificationGranted } from './notifications/notifications';
import { getTrips } from './storage/database';
import { EMPTY_PROFILE, getOdometer, getProfile, type Profile } from './storage/profile';
import { getAccessLevel, getIsTracking, setTrackingStarted, setTrackingStopped, type AccessLevel } from './tracking/tracking';
import type { Trip } from './trips/trip';
import { getManualTripState, setMissingPlaceLabels, setStaleAutoTripClosed } from './trips/trip-service';

export type AppData = {
  trips: Trip[];
  profile: Profile;
  odometer: number;
  accessLevel: AccessLevel;
  isNotificationGranted: boolean;
  isLoaded: boolean;
};

const INITIAL_DATA: AppData = { trips: [], profile: EMPTY_PROFILE, odometer: 0, accessLevel: 'none', isNotificationGranted: false, isLoaded: false };

const setTrackingAligned = async (accessLevel: AccessLevel): Promise<undefined> => {
  const isTripActive = (await getManualTripState()) !== null;
  const isTracking = await getIsTracking();
  if ((accessLevel === 'always' || isTripActive) && !isTracking) {
    return setTrackingStarted(isTripActive);
  }
  if (accessLevel !== 'always' && !isTripActive && isTracking) {
    return setTrackingStopped();
  }
  return undefined;
};

const getLoadedAppData = async (): Promise<AppData> => {
  await setStaleAutoTripClosed(Date.now());
  const profile = await getProfile();
  const accessLevel = await getAccessLevel();
  if (profile.isOnboarded) {
    await setTrackingAligned(accessLevel);
  }
  return {
    trips: await getTrips(),
    profile,
    odometer: await getOdometer(),
    accessLevel,
    isNotificationGranted: await getIsNotificationGranted(),
    isLoaded: true,
  };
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
