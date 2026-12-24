import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { useSettings } from '../settings/settings-provider';
import { getDeviceRegionCode } from '../settings/settings-storage';
import { ANALYTICS_EVENTS, track } from './track';

const ACTIVE_APP_STATE = 'active';

export const AppOpenTracker = () => {
  const { language, themeName } = useSettings();
  const latestSettings = useRef({ language, themeName });

  useEffect(() => {
    latestSettings.current = { language, themeName };
  }, [language, themeName]);

  useEffect(() => {
    const trackOpen = () =>
      track(ANALYTICS_EVENTS.appOpen, {
        language: latestSettings.current.language,
        theme: latestSettings.current.themeName,
        deviceRegion: getDeviceRegionCode() ?? '',
      });
    trackOpen();
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === ACTIVE_APP_STATE) {
        trackOpen();
      }
    });
    return () => subscription.remove();
  }, []);

  return null;
};
