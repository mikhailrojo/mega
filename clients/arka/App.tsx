import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useFonts, Unbounded_700Bold, Unbounded_800ExtraBold } from '@expo-google-fonts/unbounded';
import { SettingsProvider } from './src/settings/SettingsProvider';
import { AlarmScreen } from './src/screens/AlarmScreen';
import { AppOpenTracker } from './src/analytics/AppOpenTracker';
import { COLORS } from './src/constants';

export default function App() {
  const [areFontsLoaded] = useFonts({ Unbounded_700Bold, Unbounded_800ExtraBold });
  if (!areFontsLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={COLORS.warm} />
      </View>
    );
  }
  return (
    <SettingsProvider>
      <AppOpenTracker />
      <AlarmScreen />
    </SettingsProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' },
});
