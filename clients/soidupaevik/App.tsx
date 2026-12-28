import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Geist_400Regular, Geist_500Medium, Geist_600SemiBold } from '@expo-google-fonts/geist';
import { useFonts } from 'expo-font';
import { getLocales } from 'expo-localization';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ANALYTICS_EVENTS, track } from './src/analytics/track';
import { getStrings } from './src/i18n/language';
import { StringsProvider } from './src/i18n/strings-context';
import { getRequestedNotifications, setNotificationSetup } from './src/notifications/notifications';
import { addCarConnectionListener } from './modules/car-connection';
import { HomeScreen, type HomeOffer } from './src/screens/home-screen';
import { OnboardingScreen, PaywallScreen } from './src/screens/onboarding-screen';
import { ReportScreen } from './src/screens/report-screen';
import { SettingsSheet } from './src/screens/settings-sheet';
import { EndTripScreen, StartTripScreen, type TripStartInput } from './src/screens/trip-flow';
import { getStoredValue, removeTrip, setStoredValue, setTripChanges, type TripChanges } from './src/storage/database';
import { setProfile } from './src/storage/profile';
import { getMotionAuthorization, getRequestedMotionAuthorization } from './modules/motion-activity';
import { getAccessLevel, getRequestedAccessLevel, getRequestedForegroundLevel, setTrackingForLevel } from './src/tracking/tracking';
import type { ManualTripFinish, ManualTripState, Trip } from './src/trips/trip';
import { setAutoTripFinishedNow, setManualTripFinished, setManualTripStarted } from './src/trips/trip-service';
import { useAppData } from './src/use-app-data';
import { useAccessGate } from './src/subscription/use-access-gate';

type Screen = 'home' | 'reports' | 'sample';
type Flow = { step: 'none' } | { step: 'start' } | { step: 'end'; state: ManualTripState };
type OfferKind = 'location' | 'motion' | 'notifications';
type OfferFlags = Record<OfferKind, boolean> & { reportsOpened: boolean };

const OFFER_FLAGS_KEY = 'offer-flags';
const OFFER_NOTE_DURATION_MS = 4000;
const ACTIVE_APP_STATE = 'active';
const ANDROID_PLATFORM = 'android';
const INITIAL_OFFER_FLAGS: OfferFlags = { location: true, motion: true, notifications: true, reportsOpened: false };
const EMPTY_OFFER_FLAGS: OfferFlags = { location: false, motion: false, notifications: false, reportsOpened: false };

const Root = () => {
  const { trips, profile, odometer, accessLevel, isNotificationGranted, isLoaded, refresh } = useAppData();
  const strings = useMemo(() => getStrings(profile.language), [profile.language]);
  const { gate, trialDays, isGateLoaded, refreshGate } = useAccessGate(isLoaded && profile.isOnboarded);
  const [screen, setScreen] = useState<Screen>('home');
  const [flow, setFlow] = useState<Flow>({ step: 'none' });
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const [offerFlags, setOfferFlags] = useState<OfferFlags>(INITIAL_OFFER_FLAGS);
  const [offerNote, setOfferNote] = useState('');

  const openStart = useCallback(async () => {
    await getRequestedForegroundLevel();
    setFlow({ step: 'start' });
  }, []);

  useEffect(() => {
    setNotificationSetup();
    void getStoredValue<OfferFlags>(OFFER_FLAGS_KEY).then((storedFlags) => setOfferFlags({ ...EMPTY_OFFER_FLAGS, ...(storedFlags ?? {}) }));
    const trackOpen = () => track(ANALYTICS_EVENTS.appOpen, { deviceRegion: getLocales().at(0)?.regionCode ?? '' });
    trackOpen();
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

  const getOfferKind = (): OfferKind | null => {
    if (accessLevel === 'always' && getMotionAuthorization() === 'notDetermined' && !offerFlags.motion) {
      return 'motion';
    }
    if (accessLevel === 'always' && !isNotificationGranted && !offerFlags.notifications) {
      return 'notifications';
    }
    const hasUsedApp = trips.length > 0 || offerFlags.reportsOpened;
    if (hasUsedApp && accessLevel !== 'always' && !offerFlags.location) {
      return 'location';
    }
    if (trips.length > 0 && !isNotificationGranted && !offerFlags.notifications) {
      return 'notifications';
    }
    return null;
  };
  const offerKind = isLoaded && profile.isOnboarded ? getOfferKind() : null;

  useEffect(() => {
    if (offerKind !== null) {
      track(ANALYTICS_EVENTS.permissionOfferShown, { type: offerKind });
    }
  }, [offerKind]);

  const setOfferFlag = async (flag: keyof OfferFlags): Promise<undefined> => {
    const nextFlags = { ...offerFlags, [flag]: true };
    setOfferFlags(nextFlags);
    await setStoredValue(OFFER_FLAGS_KEY, nextFlags);
    return undefined;
  };

  const requestAccess = async () => {
    const levelBefore = await getAccessLevel();
    const levelAfter = await getRequestedAccessLevel();
    if (levelAfter === 'always' && getMotionAuthorization() === 'notDetermined') {
      await getRequestedMotionAuthorization();
    }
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

  const acceptOffer = async (kind: OfferKind) => {
    track(ANALYTICS_EVENTS.permissionOfferAccepted, { type: kind });
    await setOfferFlag(kind);
    if (kind === 'location') {
      await requestAccess();
      return;
    }
    if (kind === 'motion') {
      await getRequestedMotionAuthorization();
      await refresh();
      return;
    }
    await requestNotifications();
  };

  const dismissOffer = async (kind: OfferKind) => {
    track(ANALYTICS_EVENTS.permissionOfferDismissed, { type: kind });
    setOfferNote(strings.offerDismissedNote);
    await setOfferFlag(kind);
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
    await setManualTripStarted(input.odometerStart, input.purpose);
    await setTrackingForLevel(await getAccessLevel(), true);
    track(ANALYTICS_EVENTS.tripStarted, { source: 'manual' });
    setFlow({ step: 'none' });
    await refresh();
  };

  const saveTrip = async (finish: ManualTripFinish) => {
    await setManualTripFinished(finish);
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

  if (!isLoaded) {
    return null;
  }

  const offerTexts: Record<OfferKind, string> = {
    location: Platform.OS === ANDROID_PLATFORM ? strings.offerAutoTextAndroid : strings.offerAutoText,
    motion: strings.offerMotionText,
    notifications: strings.offerNotificationsText,
  };
  const permissionOffer: HomeOffer | null =
    offerKind === null
      ? null
      : { text: offerTexts[offerKind], actionLabel: strings.offerAutoAction, onAccept: () => void acceptOffer(offerKind), onDismiss: () => void dismissOffer(offerKind) };
  const homeOffer: HomeOffer | null = permissionOffer;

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
      return <EndTripScreen state={flow.state} ratePerKm={profile.ratePerKm} onSave={(finish) => void saveTrip(finish)} />;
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
          offer={homeOffer}
          offerNote={offerNote}
          onStartTrip={() => void openStart()}
          onFinishTrip={(state) => setFlow({ step: 'end', state })}
          onFinishAutoTrip={() => void setAutoTripFinishedNow().then(refresh)}
          odometer={odometer}
          onOpenReports={() => void openReports()}
          onOpenSampleReport={() => void openSampleReport()}
          isFirstTripHintVisible={accessLevel !== 'always'}
          onOpenSettings={() => setIsSettingsVisible(true)}
        />
        <SettingsSheet
          isVisible={isSettingsVisible}
          profile={profile}
          accessLevel={accessLevel}
          isNotificationGranted={isNotificationGranted}
          onClose={() => setIsSettingsVisible(false)}
          onChanged={() => void refresh()}
          onRequestAccess={() => void requestAccess()}
          onRequestNotifications={() => void requestNotifications()}
        />
      </>
    );
  };

  return <StringsProvider strings={strings}>{getContent()}</StringsProvider>;
};

export default function App() {
  const [areFontsLoaded] = useFonts({ Geist_400Regular, Geist_500Medium, Geist_600SemiBold });
  if (!areFontsLoaded) {
    return null;
  }
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Root />
    </SafeAreaProvider>
  );
}
