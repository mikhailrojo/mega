import { Platform } from 'react-native';
import type { Edge } from 'react-native-safe-area-context';

export const IS_IOS_WIDGET_GUIDE = Platform.OS === 'ios';

export const SHEET_SAFE_AREA_EDGES: Edge[] = Platform.OS === 'android' ? ['top', 'bottom'] : [];
