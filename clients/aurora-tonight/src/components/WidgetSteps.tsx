import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS } from '../constants/theme';
import { AppMark } from './AppMark';

type WidgetStepsProps = {
  holdLabel: string;
  editLabel: string;
  pickLabel: string;
};

type StepProps = {
  index: number;
  label: string;
  children: ReactNode;
};

type PhoneProps = {
  children: ReactNode;
};

const APP_TILES_COUNT = 8;
const FINGER_SIZE = 26;
const MARK_SIZE = 18;
const EDIT_LABEL = 'Edit';
const ADD_LABEL = '+';

const Phone = ({ children }: PhoneProps) => <View style={styles.phone}>{children}</View>;

const AppGrid = ({ count }: { count: number }) => (
  <View style={styles.grid}>
    {Array.from({ length: count }, (_, index) => (
      <View key={index} style={styles.tile} />
    ))}
  </View>
);

const Step = ({ index, label, children }: StepProps) => (
  <View style={styles.step}>
    <Phone>{children}</Phone>
    <View style={styles.caption}>
      <Text style={styles.number}>{index}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  </View>
);

export const WidgetSteps = ({ holdLabel, editLabel, pickLabel }: WidgetStepsProps) => (
  <View style={styles.row}>
    <Step index={1} label={holdLabel}>
      <AppGrid count={APP_TILES_COUNT} />
      <View style={styles.finger} />
    </Step>
    <Step index={2} label={editLabel}>
      <View style={styles.editPill}>
        <Text style={styles.editText}>{EDIT_LABEL}</Text>
      </View>
      <AppGrid count={4} />
      <View style={styles.sheet}>
        <View style={styles.sheetButton}>
          <Text style={styles.sheetText}>{ADD_LABEL}</Text>
        </View>
      </View>
    </Step>
    <Step index={3} label={pickLabel}>
      <View style={styles.widget}>
        <AppMark size={MARK_SIZE} />
        <View style={styles.widgetDots}>
          <View style={[styles.widgetDot, styles.widgetDotStrong]} />
          <View style={styles.widgetDot} />
          <View style={styles.widgetDot} />
        </View>
      </View>
      <AppGrid count={4} />
    </Step>
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignSelf: 'stretch' },
  step: { width: 100, alignItems: 'center', gap: 12 },
  phone: {
    width: 84,
    height: 150,
    borderRadius: 18,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: COLORS.ink,
    padding: 10,
    gap: 8,
    overflow: 'hidden',
    backgroundColor: COLORS.white,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tile: { width: 13, height: 13, borderRadius: 4, backgroundColor: COLORS.field },
  finger: {
    position: 'absolute',
    left: 29,
    top: 78,
    width: FINGER_SIZE,
    height: FINGER_SIZE,
    borderRadius: FINGER_SIZE / 2,
    backgroundColor: COLORS.likelyDot,
    opacity: 0.55,
    borderWidth: 6,
    borderColor: COLORS.maybeDot,
  },
  editPill: { alignSelf: 'flex-start', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8, backgroundColor: COLORS.ink },
  editText: { fontFamily: FONTS.bodySemiBold, fontSize: 9, color: COLORS.white },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 52, borderTopLeftRadius: 12, borderTopRightRadius: 12, backgroundColor: COLORS.hairline, alignItems: 'center', justifyContent: 'center' },
  sheetButton: { width: 26, height: 26, borderRadius: 13, backgroundColor: COLORS.ink, alignItems: 'center', justifyContent: 'center' },
  sheetText: { fontFamily: FONTS.bodySemiBold, fontSize: 16, lineHeight: 18, color: COLORS.white },
  widget: { height: 38, borderRadius: 10, backgroundColor: COLORS.skyTop, padding: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  widgetDots: { flexDirection: 'row', gap: 3 },
  widgetDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: COLORS.quietLine },
  widgetDotStrong: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.auroraMint },
  caption: { alignItems: 'center', gap: 4 },
  number: { fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.faint },
  label: { fontFamily: FONTS.body, fontSize: 12, lineHeight: 16, color: COLORS.ink, textAlign: 'center' },
});
