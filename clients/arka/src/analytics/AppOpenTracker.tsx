import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { getLocales } from 'expo-localization';
import { ANALYTICS_EVENTS, track } from './track';
import { useSettings } from '../settings/SettingsProvider';

const ACTIVE_APP_STATE = 'active';

export const AppOpenTracker = () => {
  const { language } = useSettings();
  const latestLanguage = useRef(language);
  useEffect(() => {
    latestLanguage.current = language;
  }, [language]);
  useEffect(() => {
    const trackOpen = () =>
      track(ANALYTICS_EVENTS.appOpen, {
        language: latestLanguage.current,
        deviceRegion: getLocales().at(0)?.regionCode ?? '',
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
