import type { ThemeName } from '../settings/settings';

export type Palette = {
  background: string;
  text: string;
  muted: string;
  track: string;
  accent: string;
  onAccent: string;
  control: string;
  glow: string;
  routeNormal: string;
  sheetBackground: string;
  sheetControl: string;
  sheetDivider: string;
  statusBar: 'light' | 'dark';
};

export const PALETTES: Record<ThemeName, Palette> = {
  light: {
    background: '#fff0f4',
    text: '#2a0f18',
    muted: '#7a5560',
    track: '#fbd5df',
    accent: '#ff2d6f',
    onAccent: '#ffffff',
    control: '#fde0e8',
    glow: 'rgba(255, 45, 111, 0.45)',
    routeNormal: '#30a46c',
    sheetBackground: '#ffffff',
    sheetControl: '#f3f3f5',
    sheetDivider: '#e5e5ea',
    statusBar: 'dark',
  },
  dark: {
    background: '#1a0b12',
    text: '#ffe8ef',
    muted: '#c49aa8',
    track: '#3a1a27',
    accent: '#ff2d6f',
    onAccent: '#ffffff',
    control: '#2a1220',
    glow: 'rgba(255, 45, 111, 0.6)',
    routeNormal: '#3dd68c',
    sheetBackground: '#1a0b12',
    sheetControl: '#2a1220',
    sheetDivider: '#3a1a27',
    statusBar: 'light',
  },
};

export const FONTS = {
  semiBold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  extraBold: 'Nunito_800ExtraBold',
  black: 'Nunito_900Black',
};
