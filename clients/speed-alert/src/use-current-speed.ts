import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import * as Location from 'expo-location';

import { getSpeedKmh } from './speed';

const CURRENT_SPEED_INTERVAL_MS = 1000;
const ACTIVE_APP_STATE = 'active';

const useIsAppActive = (): boolean => {
  const [isAppActive, setIsAppActive] = useState(AppState.currentState === ACTIVE_APP_STATE);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (appState) => setIsAppActive(appState === ACTIVE_APP_STATE));
    return () => subscription.remove();
  }, []);
  return isAppActive;
};

export const useCurrentSpeed = (): number => {
  const isAppActive = useIsAppActive();
  const [speedKmh, setSpeedKmh] = useState(0);

  useEffect(() => {
    if (!isAppActive) {
      return undefined;
    }
    const subscriptionPromise = Location.watchPositionAsync(
      { accuracy: Location.Accuracy.BestForNavigation, timeInterval: CURRENT_SPEED_INTERVAL_MS, distanceInterval: 0 },
      (location) => setSpeedKmh(getSpeedKmh(location) ?? 0),
    ).catch(() => undefined);
    return () => {
      void subscriptionPromise.then((subscription) => subscription?.remove());
    };
  }, [isAppActive]);

  return speedKmh;
};
