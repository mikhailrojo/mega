import { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import type { NativeBottomTabIcon } from '@react-navigation/bottom-tabs/unstable';

const ICON_SIZE = 24;
const ICON_COLOR = '#000000';

export type TabIcons = {
  search: NativeBottomTabIcon;
  favorites: NativeBottomTabIcon;
  settings: NativeBottomTabIcon;
};

const IOS_TAB_ICONS: TabIcons = {
  search: { type: 'sfSymbol', name: 'magnifyingglass' },
  favorites: { type: 'sfSymbol', name: 'star.fill' },
  settings: { type: 'sfSymbol', name: 'gearshape.fill' },
};

const loadAndroidTabIcons = async (): Promise<TabIcons> => {
  const [search, favorites, settings] = await Promise.all([
    Ionicons.getImageSource('search', ICON_SIZE, ICON_COLOR),
    Ionicons.getImageSource('star', ICON_SIZE, ICON_COLOR),
    Ionicons.getImageSource('settings-sharp', ICON_SIZE, ICON_COLOR),
  ]);
  return {
    search: { type: 'image', source: search ?? {} },
    favorites: { type: 'image', source: favorites ?? {} },
    settings: { type: 'image', source: settings ?? {} },
  };
};

export const useTabIcons = (): TabIcons | null => {
  const isIos = process.env.EXPO_OS === 'ios';
  const [androidIcons, setAndroidIcons] = useState<TabIcons | null>(null);

  useEffect(() => {
    if (isIos) {
      return;
    }
    loadAndroidTabIcons().then(setAndroidIcons);
  }, [isIos]);

  return isIos ? IOS_TAB_ICONS : androidIcons;
};
