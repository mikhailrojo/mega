import React from 'react';
import { Platform } from 'react-native';
import { createNativeBottomTabNavigator } from '@react-navigation/bottom-tabs/unstable';
import {
  createNativeStackNavigator,
  type NativeStackNavigationOptions,
} from '@react-navigation/native-stack';

import { useLanguage } from '../i18n/LanguageContext';
import { AboutScreen } from '../screens/AboutScreen';
import { FeedbackScreen } from '../screens/FeedbackScreen';
import { FavoritesScreen } from '../screens/FavoritesScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { TranslationLanguageScreen } from '../screens/TranslationLanguageScreen';
import { WordDetailScreen } from '../screens/WordDetailScreen';
import { useColors, type ThemeColors } from '../theme/colors';
import { useTabIcons } from './tabIcons';
import type {
  FavoritesStackParamList,
  RootTabParamList,
  SearchStackParamList,
  SettingsStackParamList,
} from './types';

const Tab = createNativeBottomTabNavigator<RootTabParamList>();
const SearchStack = createNativeStackNavigator<SearchStackParamList>();
const FavoritesStack = createNativeStackNavigator<FavoritesStackParamList>();
const SettingsStack = createNativeStackNavigator<SettingsStackParamList>();

const getStackOptions = (
  colors: ThemeColors,
): NativeStackNavigationOptions => ({
  headerTransparent: Platform.OS === 'ios',
  headerShadowVisible: false,
  headerBackButtonDisplayMode: 'minimal',
  headerTintColor: colors.textPrimary,
  headerStyle: Platform.select({
    ios: undefined,
    default: { backgroundColor: colors.background },
  }),
  contentStyle: { backgroundColor: colors.background },
});

const LARGE_TITLE_OPTIONS: NativeStackNavigationOptions = {
  headerLargeTitleEnabled: true,
};

const EMPTY_TITLE_OPTIONS: NativeStackNavigationOptions = {
  title: '',
};

const SearchStackNavigator = () => {
  const colors = useColors();
  return (
    <SearchStack.Navigator screenOptions={getStackOptions(colors)}>
      <SearchStack.Screen
        name="SearchHome"
        component={SearchScreen}
        options={EMPTY_TITLE_OPTIONS}
      />
      <SearchStack.Screen
        name="WordDetail"
        component={WordDetailScreen}
        options={EMPTY_TITLE_OPTIONS}
      />
    </SearchStack.Navigator>
  );
};

const FavoritesStackNavigator = () => {
  const { t } = useLanguage();
  const colors = useColors();
  return (
    <FavoritesStack.Navigator screenOptions={getStackOptions(colors)}>
      <FavoritesStack.Screen
        name="FavoritesHome"
        component={FavoritesScreen}
        options={{ ...LARGE_TITLE_OPTIONS, title: t.favoritesTitle }}
      />
      <FavoritesStack.Screen
        name="WordDetail"
        component={WordDetailScreen}
        options={EMPTY_TITLE_OPTIONS}
      />
    </FavoritesStack.Navigator>
  );
};

const SettingsStackNavigator = () => {
  const { t } = useLanguage();
  const colors = useColors();
  return (
    <SettingsStack.Navigator screenOptions={getStackOptions(colors)}>
      <SettingsStack.Screen
        name="SettingsHome"
        component={SettingsScreen}
        options={{ ...LARGE_TITLE_OPTIONS, title: t.settingsTitle }}
      />
      <SettingsStack.Screen
        name="TranslationLanguage"
        component={TranslationLanguageScreen}
        options={{ title: t.translationLanguage }}
      />
      <SettingsStack.Screen
        name="Feedback"
        component={FeedbackScreen}
        options={{ title: t.feedbackTitle }}
      />
      <SettingsStack.Screen
        name="About"
        component={AboutScreen}
        options={{ title: t.aboutTitle }}
      />
    </SettingsStack.Navigator>
  );
};

export const RootNavigator = () => {
  const { t } = useLanguage();
  const colors = useColors();
  const tabIcons = useTabIcons();

  if (!tabIcons) {
    return null;
  }

  return (
    <Tab.Navigator
      initialRouteName="SearchTab"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
      }}
    >
      <Tab.Screen
        name="FavoritesTab"
        component={FavoritesStackNavigator}
        options={{ title: t.tabFavorites, tabBarIcon: tabIcons.favorites }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsStackNavigator}
        options={{ title: t.tabSettings, tabBarIcon: tabIcons.settings }}
      />
      <Tab.Screen
        name="SearchTab"
        component={SearchStackNavigator}
        options={{
          title: t.tabSearch,
          tabBarRole: 'search',
          tabBarSearchAutoFocus: true,
          tabBarIcon: tabIcons.search,
        }}
      />
    </Tab.Navigator>
  );
};
