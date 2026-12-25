import { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { getLocales } from 'expo-localization';
import { InstrumentSerif_400Regular } from '@expo-google-fonts/instrument-serif';
import { Geist_400Regular, Geist_500Medium, Geist_600SemiBold } from '@expo-google-fonts/geist';
import { HomeScreen } from './src/screens/HomeScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { getAppState, setAppState, type AppState } from './src/storage/app-state';
import { setForegroundNotificationHandler } from './src/notifications/notifications';
import { I18nProvider } from './src/i18n/i18n-context';
import { getDeviceLanguageCode, getLanguage, type LanguageCode } from './src/i18n/languages';

const queryClient = new QueryClient();
const FALLBACK_DEVICE_LOCALE = 'en';

setForegroundNotificationHandler();

const getInitialLanguageCode = (appState: AppState): LanguageCode =>
  appState.languageCode ? getLanguage(appState.languageCode).code : getDeviceLanguageCode(getLocales().at(0)?.languageTag ?? FALLBACK_DEVICE_LOCALE);

export default function App() {
  const [fontsLoaded] = useFonts({ InstrumentSerif_400Regular, Geist_400Regular, Geist_500Medium, Geist_600SemiBold });
  const [appState, setLoadedAppState] = useState<AppState | undefined>(undefined);
  const [languageCode, setLanguageCode] = useState<LanguageCode | undefined>(undefined);

  useEffect(() => {
    getAppState().then((storedState) => {
      setLoadedAppState(storedState);
      setLanguageCode(getInitialLanguageCode(storedState));
    });
  }, []);

  if (!fontsLoaded || !appState || !languageCode) {
    return null;
  }

  const completeOnboarding = async () => setLoadedAppState(await setAppState({ onboardingCompleted: true }));
  const restartOnboarding = async () => setLoadedAppState(await setAppState({ onboardingCompleted: false }));
  const changeLanguage = async (code: LanguageCode) => {
    setLanguageCode(code);
    await setAppState({ languageCode: code });
  };

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider languageCode={languageCode} onLanguageChange={changeLanguage}>
        <SafeAreaProvider>
          {appState.onboardingCompleted ? <HomeScreen onShowIntro={restartOnboarding} /> : <OnboardingScreen onDone={completeOnboarding} />}
          <StatusBar style="dark" />
        </SafeAreaProvider>
      </I18nProvider>
    </QueryClientProvider>
  );
}
