import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, Nunito_900Black, useFonts } from '@expo-google-fonts/nunito';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppOpenTracker } from './src/analytics/app-open-tracker';
import { ANALYTICS_EVENTS, track } from './src/analytics/track';
import { getIsOnboardingCompleted, setOnboardingCompleted } from './src/onboarding-storage';
import { HistorySheet } from './src/screens/history-sheet';
import { HomeScreen } from './src/screens/home-screen';
import { PermissionsScreen } from './src/screens/permissions-screen';
import { SettingsSheet } from './src/screens/settings-sheet';
import { WelcomeScreen } from './src/screens/welcome-screen';
import { SettingsProvider, useSettings } from './src/settings/settings-provider';
import { getMissingPermission } from './src/tracking';

type Step = 'loading' | 'welcome' | 'permissions' | 'home';

const Root = () => {
  const { palette } = useSettings();
  const [step, setStep] = useState<Step>('loading');
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const [isHistoryVisible, setIsHistoryVisible] = useState(false);

  useEffect(() => {
    void getIsOnboardingCompleted().then((isCompleted) => setStep(isCompleted ? 'home' : 'welcome'));
  }, []);

  const finishOnboarding = async () => {
    const missingPermission = await getMissingPermission();
    await setOnboardingCompleted();
    track(ANALYTICS_EVENTS.onboardingCompleted, { missingPermission: missingPermission ?? 'none' });
    setStep('home');
  };

  return (
    <>
      <StatusBar style={palette.statusBar} />
      <AppOpenTracker />
      {step === 'welcome' ? <WelcomeScreen onNext={() => setStep('permissions')} /> : null}
      {step === 'permissions' ? <PermissionsScreen onAllow={() => void finishOnboarding()} /> : null}
      {step === 'home' ? <HomeScreen onOpenSettings={() => setIsSettingsVisible(true)} onOpenHistory={() => setIsHistoryVisible(true)} /> : null}
      <SettingsSheet isVisible={isSettingsVisible} onClose={() => setIsSettingsVisible(false)} />
      <HistorySheet isVisible={isHistoryVisible} onClose={() => setIsHistoryVisible(false)} />
    </>
  );
};

export default function App() {
  const [areFontsLoaded] = useFonts({ Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, Nunito_900Black });
  if (!areFontsLoaded) {
    return null;
  }
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <Root />
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
