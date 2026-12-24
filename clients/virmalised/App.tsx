import { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { InstrumentSerif_400Regular } from '@expo-google-fonts/instrument-serif';
import { Geist_400Regular, Geist_500Medium, Geist_600SemiBold } from '@expo-google-fonts/geist';
import { HomeScreen } from './src/screens/HomeScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { getAppState, setAppState } from './src/storage/app-state';
import { setForegroundNotificationHandler } from './src/notifications/notifications';

const queryClient = new QueryClient();

setForegroundNotificationHandler();

export default function App() {
  const [fontsLoaded] = useFonts({ InstrumentSerif_400Regular, Geist_400Regular, Geist_500Medium, Geist_600SemiBold });
  const [isOnboardingCompleted, setIsOnboardingCompleted] = useState<boolean | undefined>(undefined);

  useEffect(() => {
    getAppState().then((appState) => setIsOnboardingCompleted(appState.onboardingCompleted));
  }, []);

  if (!fontsLoaded || isOnboardingCompleted === undefined) {
    return null;
  }

  const completeOnboarding = async () => {
    await setAppState({ onboardingCompleted: true });
    setIsOnboardingCompleted(true);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        {isOnboardingCompleted ? <HomeScreen /> : <OnboardingScreen onDone={completeOnboarding} />}
        <StatusBar style="dark" />
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
