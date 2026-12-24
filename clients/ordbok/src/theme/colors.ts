import { useColorScheme } from 'react-native';

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceMuted: string;
  accent: string;
  ring: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  separator: string;
  warningBg: string;
  warningFg: string;
};

export const LIGHT_COLORS: ThemeColors = {
  background: '#FFFFFF',
  surface: '#F5F5F7',
  surfaceMuted: '#EBEBEF',
  accent: '#1F5FA8',
  ring: '#FECC02',
  textPrimary: '#1C1C1E',
  textSecondary: '#6C6C70',
  textTertiary: '#8E8E93',
  separator: 'rgba(60, 60, 67, 0.12)',
  warningBg: '#FFF4E0',
  warningFg: '#8A5300',
};

export const DARK_COLORS: ThemeColors = {
  background: '#000000',
  surface: '#1C1C1E',
  surfaceMuted: '#2C2C2E',
  accent: '#7FB0EA',
  ring: '#FECC02',
  textPrimary: '#F2F2F7',
  textSecondary: '#AEAEB2',
  textTertiary: '#8E8E93',
  separator: 'rgba(84, 84, 88, 0.4)',
  warningBg: '#3A2A10',
  warningFg: '#FFC56B',
};

export const useColors = (): ThemeColors =>
  useColorScheme() === 'dark' ? DARK_COLORS : LIGHT_COLORS;
