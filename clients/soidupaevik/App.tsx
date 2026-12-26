import { useCallback, useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { Geist_400Regular, Geist_500Medium, Geist_600SemiBold } from '@expo-google-fonts/geist';
import { useFonts } from 'expo-font';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { TRIP_REVIEW_PERSONAL_ACTION, TRIP_REVIEW_WORK_ACTION } from './src/constants';
import { getStrings } from './src/i18n/language';
import { StringsProvider } from './src/i18n/strings-context';
import { getIsNotificationGranted, setNotificationSetup } from './src/notifications/notifications';
import { HomeScreen } from './src/screens/home-screen';
import { OnboardingScreen } from './src/screens/onboarding-screen';
import { ReportScreen } from './src/screens/report-screen';
import { SettingsSheet } from './src/screens/settings-sheet';
import { TripDetailSheet } from './src/screens/trip-detail-sheet';
import { DrivingScreen, EndTripScreen, StartTripScreen, type TripStartInput } from './src/screens/trip-flow';
import { setTripChanges } from './src/storage/database';
import { setProfile } from './src/storage/profile';
import { COLORS, FONTS } from './src/theme';
import { getIsLocationGranted, setTrackingStarted, setTrackingStopped } from './src/tracking/tracking';
import type { ManualTripState, Trip, TripKind } from './src/trips/trip';
import { getManualTripState, setManualTripCancelled, setManualTripFinished, setManualTripStarted, setTripKindByStartedAt } from './src/trips/trip-service';
import { useAppData } from './src/use-app-data';

type Tab = 'trips' | 'report';
type Flow = { step: 'none' } | { step: 'start' } | { step: 'driving' } | { step: 'end'; state: ManualTripState };

const ACTION_KINDS: Record<string, TripKind> = {
  [TRIP_REVIEW_WORK_ACTION]: 'work',
  [TRIP_REVIEW_PERSONAL_ACTION]: 'personal',
};

const Root = () => {
  const insets = useSafeAreaInsets();
  const { trips, profile, odometer, isTrackingHealthy, isLoaded, refresh } = useAppData();
  const strings = useMemo(() => getStrings(profile.language), [profile.language]);
  const [tab, setTab] = useState<Tab>('trips');
  const [flow, setFlow] = useState<Flow>({ step: 'none' });
  const [openTrip, setOpenTrip] = useState<Trip | null>(null);
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);

  const handleResponse = useCallback(
    async (response: Notifications.NotificationResponse) => {
      const kind = ACTION_KINDS[response.actionIdentifier];
      const startedAt = Number(response.notification.request.content.data?.startedAt);
      if (kind !== undefined && Number.isFinite(startedAt)) {
        await setTripKindByStartedAt(startedAt, kind);
      }
      await refresh();
    },
    [refresh],
  );

  useEffect(() => {
    void setNotificationSetup(strings);
  }, [strings]);

  useEffect(() => {
    const lastResponse = Notifications.getLastNotificationResponse();
    if (lastResponse) {
      void handleResponse(lastResponse);
      Notifications.clearLastNotificationResponse();
    }
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => void handleResponse(response));
    return () => subscription.remove();
  }, [handleResponse]);

  useEffect(() => {
    if (!isLoaded || !profile.isOnboarded) {
      return;
    }
    if (profile.mode === 'auto') {
      void setTrackingStarted();
    }
    void getManualTripState().then((state) => {
      if (state !== null) {
        setFlow({ step: 'driving' });
      }
    });
  }, [isLoaded, profile.isOnboarded, profile.mode]);

  const classify = async (trip: Trip, isWork: boolean) => {
    await setTripChanges(trip, { kind: isWork ? 'work' : 'personal', purpose: isWork ? trip.purpose || strings.defaultPurpose : '' });
    await refresh();
  };

  const enableTracking = async () => {
    await getIsNotificationGranted();
    if (!(await getIsLocationGranted())) {
      await Linking.openSettings();
      return;
    }
    await setProfile({ ...profile, mode: 'auto' });
    await setTrackingStarted();
    await refresh();
  };

  const startTrip = async (input: TripStartInput) => {
    if (input.carPlate !== '' && input.carPlate !== profile.carPlate) {
      await setProfile({ ...profile, carPlate: input.carPlate });
    }
    await getIsNotificationGranted();
    if (await getIsLocationGranted()) {
      await setTrackingStarted();
    }
    await setManualTripStarted(input.odometerStart, input.purpose);
    setFlow({ step: 'driving' });
  };

  const stopTripTracking = async () => {
    if (profile.mode === 'manual') {
      await setTrackingStopped();
    }
  };

  const saveTrip = async (odometerEnd: number, purpose: string, comment: string) => {
    await setManualTripFinished(odometerEnd, purpose, comment);
    await stopTripTracking();
    setFlow({ step: 'none' });
    await refresh();
  };

  const discardTrip = async () => {
    await setManualTripCancelled();
    await stopTripTracking();
    setFlow({ step: 'none' });
    await refresh();
  };

  if (!isLoaded) {
    return null;
  }

  const getContent = () => {
    if (!profile.isOnboarded) {
      return <OnboardingScreen profile={profile} odometer={odometer} onDone={() => void refresh()} onLanguageChanged={() => void refresh()} />;
    }
    if (flow.step === 'start') {
      return <StartTripScreen odometer={odometer} carPlate={profile.carPlate} onCancel={() => setFlow({ step: 'none' })} onStart={(input) => void startTrip(input)} />;
    }
    if (flow.step === 'driving') {
      return <DrivingScreen onFinish={(state) => setFlow({ step: 'end', state })} />;
    }
    if (flow.step === 'end') {
      return <EndTripScreen state={flow.state} onSave={(value, purpose, comment) => void saveTrip(value, purpose, comment)} onDiscard={() => void discardTrip()} />;
    }
    return (
      <View style={appStyles.screen}>
        <View style={appStyles.body}>
          {tab === 'trips' ? (
            <HomeScreen
              trips={trips}
              profile={profile}
              isTrackingHealthy={isTrackingHealthy}
              onStartTrip={() => setFlow({ step: 'start' })}
              onOpenTrip={setOpenTrip}
              onClassify={(trip, isWork) => void classify(trip, isWork)}
              onOpenSettings={() => setIsSettingsVisible(true)}
              onEnableTracking={() => void enableTracking()}
            />
          ) : (
            <ReportScreen trips={trips} profile={profile} onOpenTrip={setOpenTrip} />
          )}
        </View>
        <View style={[appStyles.tabs, { paddingBottom: insets.bottom }]}>
          {(['trips', 'report'] as const).map((tabOption) => (
            <Pressable key={tabOption} accessibilityRole="tab" accessibilityState={{ selected: tab === tabOption }} onPress={() => setTab(tabOption)} style={appStyles.tab}>
              <Text style={[appStyles.tabText, { color: tab === tabOption ? COLORS.ink : COLORS.muted }]}>{tabOption === 'trips' ? strings.tabTrips : strings.tabReport}</Text>
            </Pressable>
          ))}
        </View>
        <TripDetailSheet trip={openTrip} ratePerKm={profile.ratePerKm} onClose={() => setOpenTrip(null)} onChanged={() => void refresh()} />
        <SettingsSheet isVisible={isSettingsVisible} profile={profile} onClose={() => setIsSettingsVisible(false)} onChanged={() => void refresh()} />
      </View>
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

const appStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  body: { flex: 1 },
  tabs: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: COLORS.line, backgroundColor: COLORS.background },
  tab: { flex: 1, height: 56, alignItems: 'center', justifyContent: 'center' },
  tabText: { fontFamily: FONTS.medium, fontSize: 14 },
});
