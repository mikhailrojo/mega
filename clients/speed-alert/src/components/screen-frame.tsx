import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSettings } from '../settings/settings-provider';

const TOP_GAP = 12;
const BOTTOM_GAP = 28;

type ScreenFrameProps = {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
};

export const ScreenFrame = ({ header, footer, children }: ScreenFrameProps) => {
  const { palette } = useSettings();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: palette.background,
        paddingTop: insets.top + TOP_GAP,
        paddingBottom: insets.bottom + BOTTOM_GAP,
        paddingHorizontal: 28,
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      {header}
      {children}
      {footer}
    </View>
  );
};
