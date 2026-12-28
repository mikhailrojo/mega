import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Geist_400Regular, Geist_500Medium, Geist_600SemiBold } from '@expo-google-fonts/geist';
import { useFonts } from 'expo-font';
import { getLocales } from 'expo-localization';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ANALYTICS_EVENTS, track } from './src/analytics/track';
import { getRateAt } from './src/country/country';
import { getStrings } from './src/i18n/language';
import { StringsProvider } from './src/i18n/strings-context';
import { getRequestedNotifications, setNotificationSetup } from './src/notifications/notifications';
import { addCarConnectionListener } from './modules/car-connection';
import { HomeScreen, type HomeHint } from './src/screens/home-screen';
import { OnboardingScreen, PaywallScreen } from './src/screens/onboarding-screen';
import { ReportScreen } from './src/screens/report-screen';
import { SettingsSheet } from './src/screens/settings-sheet';
import { StorageFailedScreen } from './src/screens/storage-failed-screen';
import { EndTripScreen, StartTripScreen, type TripStartInput } from './src/screens/trip-flow';
import { getStoredValue, removeTrip, setStoredValue, setTripChanges, type TripChanges } from './src/storage/database';
import { setProfile } from './src/storage/profile';
import { getIsTileAdded, getIsTileRequestSupported, getIsTileSupported, getLastShortcutRunAt, getRequestedTileAdded } from './modules/shortcut-intents';
import { getAccessLevel, getRequestedAccessLevel, getRequestedForegroundLevel, setTrackingForLevel } from './src/tracking/tracking';
import type { ManualTripFinish, ManualTripState, Trip } from './src/trips/trip';
import { getQueued } from './src/tracking/trip-queue';
import { getManualTripEndPending, getManualTripState, setAutoTripFinishedNow, setManualTripFinished, setManualTripStarted } from './src/trips/trip-service';
import { useAppData } from './src/use-app-data';
import { getPreloadedOffers } from './src/subscription/offers-cache';
import { useAccessGate } from './src/subscription/use-access-gate';

type Screen = 'home' | 'reports' | 'sample';
type Flow = { step: 'none' } | { step: 'start' } | { step: 'end'; state: ManualTripState };
type OfferFlags = { shortcut: boolean; reportsOpened: boolean };
type HintKind = 'location' | 'shortcut';

const OFFER_FLAGS_KEY = 'offer-flags';
const OFFER_NOTE_DURATION_MS = 4000;
const ACTIVE_APP_STATE = 'active';
const ANDROID_PLATFORM = 'android';
const INITIAL_OFFER_FLAGS: OfferFlags = { shortcut: true, reportsOpened: false };
const FONT_WAIT_MS = 1500;
const EMPTY_OFFER_FLAGS: OfferFlags = { shortcut: false, reportsOpened: false };

const Root = () => {
  const { trips, profile, odometer, system, loadState, refresh } = useAppData();
  const isLoaded = loadState === 'loaded';
  const strings = useMemo(() => getStrings({ language: profile.language, country: profile.country }), [profile.language, profile.country]);
  const { gate, trialDays, isGateLoaded, refreshGate } = useAccessGate(isLoaded && profile.isOnboarded);
  const [screen, setScreen] = useState<Screen>('home');
  const [flow, setFlow] = useState<Flow>({ step: 'none' });
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const [offerFlags, setOfferFlags] = useState<OfferFlags>(INITIAL_OFFER_FLAGS);
  const [offerNote, setOfferNote] = useState('');

  const refreshTrips = useCallback(() => void refresh(), [refresh]);

  const openStart = useCallback(async () => {
    await getRequestedForegroundLevel();
    if (Platform.OS === ANDROID_PLATFORM) {
      await getRequestedNotifications();
    }
    setFlow({ step: 'start' });
  }, []);

  useEffect(() => {
    setNotificationSetup();
    void getPreloadedOffers();
    void getStoredValue<OfferFlags>(OFFER_FLAGS_KEY).then((storedFlags) => setOfferFlags({ ...EMPTY_OFFER_FLAGS, ...(storedFlags ?? {}) }));
    const trackOpen = () => track(ANALYTICS_EVENTS.appOpen, { deviceRegion: getLocales().at(0)?.regionCode ?? '' });
    if (AppState.currentState === ACTIVE_APP_STATE) {
      trackOpen();
    }
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === ACTIVE_APP_STATE) {
        trackOpen();
      }
    });
    return () => subscription.remove();
  }, []);


  useEffect(() => {
    if (offerNote === '') {
      return undefined;
    }
    const timer = setTimeout(() => setOfferNote(''), OFFER_NOTE_DURATION_MS);
    return () => clearTimeout(timer);
  }, [offerNote]);

  useEffect(() => addCarConnectionListener(() => void refresh()), [refresh]);

  useEffect(() => {
    if (!isLoaded || !profile.isOnboarded) {
      return;
    }
    void getManualTripState().then((state) => {
      if (state !== null && state.endedAt !== undefined) {
        setFlow({ step: 'end', state });
      }
    });
  }, [isLoaded, profile.isOnboarded, trips]);

  const getHintKind = (): HintKind | null => {
    if (system === null) {
      return null;
    }
    if (system.accessLevel === 'none') {
      return 'location';
    }
    if (getIsTileSupported() && getLastShortcutRunAt() === null && !getIsTileAdded() && !offerFlags.shortcut) {
      return 'shortcut';
    }
    return null;
  };
  const hintKind = isLoaded && profile.isOnboarded ? getHintKind() : null;

  useEffect(() => {
    if (hintKind !== null) {
      track(ANALYTICS_EVENTS.permissionOfferShown, { type: hintKind });
    }
  }, [hintKind]);

  const setOfferFlag = async (flag: keyof OfferFlags): Promise<undefined> => {
    const nextFlags = { ...offerFlags, [flag]: true };
    setOfferFlags(nextFlags);
    await setStoredValue(OFFER_FLAGS_KEY, nextFlags);
    return undefined;
  };

  const requestLocation = async () => {
    if ((await getRequestedForegroundLevel()) === 'none') {
      await Linking.openSettings();
    }
    await refresh();
  };

  const requestAccess = async () => {
    const levelBefore = await getAccessLevel();
    const levelAfter = await getRequestedAccessLevel();
    if (levelAfter === levelBefore && levelAfter !== 'always') {
      await Linking.openSettings();
    }
    await refresh();
  };

  const requestNotifications = async () => {
    if (!(await getRequestedNotifications())) {
      await Linking.openSettings();
    }
    await refresh();
  };

  const setTileOffered = async (): Promise<undefined> => {
    if (!getIsTileRequestSupported()) {
      setOfferNote(strings.tileHowTo);
      return undefined;
    }
    await getRequestedTileAdded(strings.startTrip);
    return undefined;
  };

  const acceptHint = async (kind: HintKind) => {
    track(ANALYTICS_EVENTS.permissionOfferAccepted, { type: kind });
    if (kind === 'location') {
      await requestLocation();
      return;
    }
    await setOfferFlag('shortcut');
    await setTileOffered();
  };

  const dismissShortcutHint = async () => {
    track(ANALYTICS_EVENTS.permissionOfferDismissed, { type: 'shortcut' });
    setOfferNote(strings.offerDismissedNote);
    await setOfferFlag('shortcut');
  };

  const openSampleReport = async () => {
    track(ANALYTICS_EVENTS.sampleReportOpened);
    setScreen('sample');
    if (!offerFlags.reportsOpened) {
      await setOfferFlag('reportsOpened');
    }
  };

  const openReports = async () => {
    track(ANALYTICS_EVENTS.reportOpened);
    setScreen('reports');
    if (!offerFlags.reportsOpened) {
      await setOfferFlag('reportsOpened');
    }
  };

  const startTrip = async (input: TripStartInput) => {
    if (input.carPlate !== '' && input.carPlate !== profile.carPlate) {
      await setProfile({ ...profile, carPlate: input.carPlate });
    }
    await getQueued(() => setManualTripStarted(input.odometerStart, input.purpose));
    await setTrackingForLevel(await getAccessLevel(), true);
    track(ANALYTICS_EVENTS.tripStarted, { source: 'manual' });
    setFlow({ step: 'none' });
    await refresh();
  };

  const endTrip = async () => {
    const state = await getQueued(getManualTripEndPending);
    await setTrackingForLevel(await getAccessLevel(), false);
    if (state === null) {
      await refresh();
      return;
    }
    setFlow({ step: 'end', state });
  };

  const saveTrip = async (finish: ManualTripFinish) => {
    await getQueued(() => setManualTripFinished(finish));
    await setTrackingForLevel(await getAccessLevel(), false);
    track(ANALYTICS_EVENTS.tripSaved, { source: 'manual', km: Math.round(finish.odometerEnd - finish.odometerStart), counted: finish.isCounted });
    setFlow({ step: 'none' });
    await refresh();
  };

  const changeTrip = async (trip: Trip, changes: TripChanges): Promise<undefined> => {
    if (changes.kind !== undefined && changes.kind !== trip.kind) {
      track(ANALYTICS_EVENTS.tripIgnoredToggled, { counted: changes.kind !== 'personal' });
    }
    await setTripChanges(trip, changes);
    await refresh();
    return undefined;
  };

  const deleteTrip = async (trip: Trip): Promise<undefined> => {
    await removeTrip(trip.id);
    await refresh();
    return undefined;
  };

  if (loadState === 'failed') {
    return <StorageFailedScreen strings={strings} onRetry={refreshTrips} />;
  }

  if (!isLoaded) {
    return null;
  }

  const hintTexts: Record<HintKind, string> = {
    location: strings.noLocationHint,
    shortcut: strings.tileHintText,
  };
  const hintActionLabels: Record<HintKind, string> = {
    location: strings.enable,
    shortcut: getIsTileRequestSupported() ? strings.tileAdd : strings.tileHowToAction,
  };
  const homeHint: HomeHint | null =
    hintKind === null
      ? null
      : {
          text: hintTexts[hintKind],
          actionLabel: hintActionLabels[hintKind],
          onAction: () => void acceptHint(hintKind),
          onDismiss: hintKind === 'shortcut' ? () => void dismissShortcutHint() : null,
        };

  const getContent = () => {
    if (!profile.isOnboarded) {
      return <OnboardingScreen profile={profile} trialDays={trialDays} onDone={() => void refresh().then(refreshGate)} onLanguageChanged={() => void refresh()} />;
    }
    if (isGateLoaded && gate === 'locked') {
      return <PaywallScreen mode="locked" trialDays={trialDays} onEntitled={() => void refreshGate()} />;
    }
    if (flow.step === 'start') {
      return <StartTripScreen odometer={odometer} carPlate={profile.carPlate} onCancel={() => setFlow({ step: 'none' })} onStart={(input) => void startTrip(input)} />;
    }
    if (flow.step === 'end') {
      return <EndTripScreen state={flow.state} ratePerKm={getRateAt(profile, flow.state.startedAt)} onSave={(finish) => void saveTrip(finish)} />;
    }
    if (screen === 'reports' || screen === 'sample') {
      return (
        <ReportScreen
          trips={trips}
          profile={profile}
          isSampleOpened={screen === 'sample'}
          onBack={() => setScreen('home')}
          onTripChanged={changeTrip}
          onTripRemoved={deleteTrip}
          onProfileChanged={() => void refresh()}
          onTripAdded={() => void refresh()}
          odometer={odometer}
        />
      );
    }
    return (
      <>
        <HomeScreen
          trips={trips}
          profile={profile}
          hint={homeHint}
          offerNote={offerNote}
          onStartTrip={() => void openStart()}
          onFinishTrip={() => void endTrip()}
          onTripEnded={refreshTrips}
          onFinishAutoTrip={() => void getQueued(setAutoTripFinishedNow).then(refresh)}
          odometer={odometer}
          onOpenReports={() => void openReports()}
          onOpenSampleReport={() => void openSampleReport()}
          onOpenSettings={() => setIsSettingsVisible(true)}
        />
        <SettingsSheet
          isVisible={isSettingsVisible}
          profile={profile}
          accessLevel={system?.accessLevel ?? 'none'}
          isNotificationGranted={system?.isNotificationGranted ?? false}
          onClose={() => setIsSettingsVisible(false)}
          onChanged={() => void refresh()}
          onRequestLocation={() => void requestLocation()}
          onRequestAlways={() => void requestAccess()}
          onRequestNotifications={() => void requestNotifications()}
        />
      </>
    );
  };

  return <StringsProvider strings={strings}>{getContent()}</StringsProvider>;
};

export default function App() {
  const [areFontsLoaded, fontError] = useFonts({ Geist_400Regular, Geist_500Medium, Geist_600SemiBold });
  const [isFontWaitOver, setIsFontWaitOver] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsFontWaitOver(true), FONT_WAIT_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!areFontsLoaded && fontError === null && !isFontWaitOver) {
    return null;
  }
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Root />
    </SafeAreaProvider>
  );
}
