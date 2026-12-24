import { NavigationContainer, DefaultTheme, createNavigationContainerRef } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Unbounded_600SemiBold, Unbounded_700Bold } from '@expo-google-fonts/unbounded';
import { GolosText_400Regular, GolosText_500Medium, GolosText_600SemiBold } from '@expo-google-fonts/golos-text';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { TodayScreen } from './src/screens/TodayScreen';
import { FlowsScreen } from './src/screens/FlowsScreen';
import { WidgetsScreen } from './src/screens/WidgetsScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { CountryScreen } from './src/screens/CountryScreen';
import { SettingsProvider, useStrings } from './src/settings/SettingsProvider';
import type { RootStackParamList } from './src/navigation/types';
import { WidgetSync } from './src/widgets/WidgetSync';
import { AppOpenTracker } from './src/analytics/AppOpenTracker';
import { ANALYTICS_EVENTS, track } from './src/analytics/track';
import { COLORS, FONTS } from './src/constants/theme';

const Tab = createBottomTabNavigator();
const RootStack = createNativeStackNavigator<RootStackParamList>();
const navigationRef = createNavigationContainerRef<RootStackParamList>();
const TAB_ROUTE_NAMES = ['Today', 'Flows', 'Widgets'];

const trackTabOpened = () => {
  const routeName = navigationRef.getCurrentRoute()?.name;
  if (routeName && TAB_ROUTE_NAMES.includes(routeName)) {
    track(ANALYTICS_EVENTS.tabOpened, { tab: routeName });
  }
};
const queryClient = new QueryClient();
const TAB_ICON_SIZE = 22;
const WIDGETS_PLATFORM = 'ios';

const NAVIGATION_THEME = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: COLORS.ground, card: COLORS.ground, primary: COLORS.ink },
};

type TabIconProps = { color: string };

const TodayIcon = ({ color }: TabIconProps) => (
  <Svg width={TAB_ICON_SIZE} height={TAB_ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round">
    <Path d="M5 20V12M10 20V6M15 20v-9M20 20V9" />
  </Svg>
);

const FlowsIcon = ({ color }: TabIconProps) => (
  <Svg width={TAB_ICON_SIZE} height={TAB_ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Circle cx={12} cy={4} r={2} />
    <Circle cx={12} cy={20} r={2} />
    <Path d="M12 7v10M9 14l3 3 3-3" />
  </Svg>
);

const WidgetsIcon = ({ color }: TabIconProps) => (
  <Svg width={TAB_ICON_SIZE} height={TAB_ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round">
    <Rect x={3} y={3} width={8} height={8} rx={2} />
    <Rect x={13} y={3} width={8} height={8} rx={2} />
    <Rect x={3} y={13} width={18} height={8} rx={2} />
  </Svg>
);

const MainTabs = () => {
  const strings = useStrings();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.ink,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarStyle: { backgroundColor: COLORS.ground, borderTopColor: COLORS.hairline },
        tabBarLabelStyle: { fontFamily: FONTS.bodyMedium, fontSize: 11 },
      }}
    >
      <Tab.Screen name="Today" component={TodayScreen} options={{ title: strings.tabToday, tabBarIcon: TodayIcon }} />
      <Tab.Screen name="Flows" component={FlowsScreen} options={{ title: strings.tabFlows, tabBarIcon: FlowsIcon }} />
      {Platform.OS === WIDGETS_PLATFORM && (
        <Tab.Screen name="Widgets" component={WidgetsScreen} options={{ title: strings.tabWidgets, tabBarIcon: WidgetsIcon }} />
      )}
    </Tab.Navigator>
  );
};

export default function App() {
  const [fontsLoaded] = useFonts({
    Unbounded_600SemiBold,
    Unbounded_700Bold,
    GolosText_400Regular,
    GolosText_500Medium,
    GolosText_600SemiBold,
  });
  if (!fontsLoaded) {
    return null;
  }
  return (
    <QueryClientProvider client={queryClient}>
      <SettingsProvider>
        <SafeAreaProvider>
          <NavigationContainer ref={navigationRef} theme={NAVIGATION_THEME} onStateChange={trackTabOpened}>
            <RootStack.Navigator screenOptions={{ headerShown: false }}>
              <RootStack.Screen name="Tabs" component={MainTabs} />
              <RootStack.Screen name="Settings" component={SettingsScreen} options={{ presentation: 'modal' }} />
              <RootStack.Screen name="Country" component={CountryScreen} options={{ presentation: 'modal' }} />
            </RootStack.Navigator>
          </NavigationContainer>
          <WidgetSync />
          <AppOpenTracker />
          <StatusBar style="dark" />
        </SafeAreaProvider>
      </SettingsProvider>
    </QueryClientProvider>
  );
}
