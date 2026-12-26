import { StyleSheet } from 'react-native';

import { FILL, INK, SECONDARY, SEPARATOR } from './constants';

export const typography = StyleSheet.create({
  largeTitle: { fontSize: 34, fontWeight: '700', color: INK, letterSpacing: -0.5 },
  title: { fontSize: 28, fontWeight: '700', color: INK, letterSpacing: -0.3 },
  paragraph: { fontSize: 17, lineHeight: 24, color: '#3A3A3C' },
  body: { fontSize: 17, color: INK },
  bodyStrong: { fontSize: 17, fontWeight: '600', color: INK },
  secondary: { fontSize: 15, color: SECONDARY },
  caption: { fontSize: 13, color: SECONDARY, fontVariant: ['tabular-nums'] },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: SECONDARY },
  thinNumber: { fontWeight: '200', color: INK, fontVariant: ['tabular-nums'], letterSpacing: -4 },
  unit: { fontSize: 17, color: SECONDARY },
});

export const layout = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  center: { alignItems: 'center', justifyContent: 'center' },
  rowBetween: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  speedRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  backButton: { height: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  card: { backgroundColor: FILL, borderRadius: 20, borderCurve: 'continuous', padding: 16, gap: 10 },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 20, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: SEPARATOR },
  chip: { fontSize: 13, paddingVertical: 7, paddingHorizontal: 11, borderRadius: 10, overflow: 'hidden', backgroundColor: FILL, color: INK },
});
