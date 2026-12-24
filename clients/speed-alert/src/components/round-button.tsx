import type { ReactNode } from 'react';
import { Pressable } from 'react-native';

import { useSettings } from '../settings/settings-provider';

const ROUND_BUTTON_SIZE = 104;
const PRESSED_OPACITY = 0.85;

type RoundButtonProps = {
  accessibilityLabel: string;
  onPress: () => void;
  isMuted?: boolean;
  children: ReactNode;
};

export const RoundButton = ({ accessibilityLabel, onPress, isMuted = false, children }: RoundButtonProps) => {
  const { palette } = useSettings();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => ({
        width: ROUND_BUTTON_SIZE,
        height: ROUND_BUTTON_SIZE,
        borderRadius: ROUND_BUTTON_SIZE / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: isMuted ? palette.text : palette.accent,
        boxShadow: isMuted ? undefined : `0 0 0 8px ${palette.control}, 0 14px 34px ${palette.glow}`,
        opacity: pressed ? PRESSED_OPACITY : 1,
      })}
    >
      {children}
    </Pressable>
  );
};
