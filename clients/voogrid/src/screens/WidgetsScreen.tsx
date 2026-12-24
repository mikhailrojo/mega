import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSnapshot } from '../hooks/use-snapshot';
import { useStrings } from '../settings/SettingsProvider';
import { COLORS, FONTS, SPACING } from '../constants/theme';
import { formatCents, formatSignedPercent, getWidthPercent } from '../format/format';

type WidgetSize = 'small' | 'medium' | 'large' | 'lock';


const LOCK_BACKGROUND = '#23262D';
const PREVIEW_BACKGROUND = '#DCD9D1';

export const WidgetsScreen = () => {
  const strings = useStrings();
  const sizeOptions: { size: WidgetSize; label: string }[] = [
    { size: 'small', label: strings.sizeSmall },
    { size: 'medium', label: strings.sizeMedium },
    { size: 'large', label: strings.sizeLarge },
    { size: 'lock', label: strings.sizeLock },
  ];
  const { data: snapshot } = useSnapshot();
  const [selectedSize, setSelectedSize] = useState<WidgetSize>('small');
  const comparisonPercent = snapshot?.prices.comparison?.percent ?? 0;
  const homeAverage = snapshot?.prices.averages.EE ?? 0;
  const neighbourAverage = snapshot?.prices.averages.FI ?? 0;
  const importPercent = snapshot?.socket.importPercent ?? 0;
  const isLock = selectedSize === 'lock';
  const steps = isLock ? strings.lockSteps : strings.homeSteps;
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title} accessibilityRole="header">
          {strings.widgetsTitle}
        </Text>
        <View style={styles.segments} accessibilityRole="tablist">
          {sizeOptions.map((option) => {
            const isSelected = option.size === selectedSize;
            return (
              <Pressable
                key={option.size}
                accessibilityRole="tab"
                accessibilityState={{ selected: isSelected }}
                onPress={() => setSelectedSize(option.size)}
                style={[styles.segment, isSelected && styles.segmentSelected]}
              >
                <Text style={[styles.segmentText, isSelected && styles.segmentTextSelected]}>{option.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={[styles.stage, { backgroundColor: isLock ? LOCK_BACKGROUND : PREVIEW_BACKGROUND }]}>
          {isLock ? (
            <View style={styles.lockRow}>
              <View style={styles.lockCircle}>
                <Text style={styles.lockValue}>{importPercent}</Text>
                <Text style={styles.lockCaption}>{strings.importShort}</Text>
              </View>
              <View style={styles.lockCircle}>
                <Text style={styles.lockValue}>{formatSignedPercent(comparisonPercent).replace('%', '')}</Text>
                <Text style={styles.lockCaption}>FI</Text>
              </View>
            </View>
          ) : (
            <View style={[styles.widget, selectedSize === 'medium' && styles.widgetMedium, selectedSize === 'large' && styles.widgetLarge]}>
              <Text style={styles.widgetCaption}>EE vs FI</Text>
              <Text style={styles.widgetNumber}>{formatSignedPercent(comparisonPercent)}</Text>
              <View style={styles.widgetBars}>
                <View style={[styles.widgetBar, { width: getWidthPercent(homeAverage, Math.max(homeAverage, neighbourAverage, 1)), backgroundColor: COLORS.home }]} />
                <View style={[styles.widgetBar, { width: getWidthPercent(neighbourAverage, Math.max(homeAverage, neighbourAverage, 1)), backgroundColor: COLORS.neighbour }]} />
              </View>
              {selectedSize !== 'small' && (
                <Text style={styles.widgetCaption}>{`${formatCents(homeAverage)} · ${formatCents(neighbourAverage)} ¢`}</Text>
              )}
            </View>
          )}
        </View>
        <Text style={styles.comingSoon}>{strings.widgetsComingSoon}</Text>
        <Text style={styles.sectionTitle}>{strings.howToAdd}</Text>
        <View style={styles.steps}>
          {steps.map((step, index) => (
            <View key={step} style={styles.step}>
              <Text style={styles.stepNumber}>{index + 1}</Text>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.ground },
  content: { padding: SPACING.screen, gap: 14 },
  title: { paddingHorizontal: 4, fontFamily: FONTS.displayBold, fontSize: 20, color: COLORS.ink },
  segments: { flexDirection: 'row', gap: 4, padding: 4, borderRadius: 14, backgroundColor: COLORS.surface },
  segment: { flex: 1, minHeight: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  segmentSelected: { backgroundColor: COLORS.white },
  segmentText: { fontFamily: FONTS.bodySemiBold, fontSize: 13, color: COLORS.muted },
  segmentTextSelected: { color: COLORS.ink },
  stage: { height: 300, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  widget: { width: 158, height: 158, borderRadius: 22, backgroundColor: COLORS.white, padding: 16, justifyContent: 'space-between' },
  widgetMedium: { width: 320 },
  widgetLarge: { width: 320, height: 260 },
  widgetCaption: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.muted },
  widgetNumber: { fontFamily: FONTS.display, fontSize: 34, letterSpacing: -1, color: COLORS.home },
  widgetBars: { gap: 5 },
  widgetBar: { height: 8, borderRadius: 3 },
  lockRow: { flexDirection: 'row', gap: 14 },
  lockCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
  lockValue: { fontFamily: FONTS.bodySemiBold, fontSize: 18, color: COLORS.white },
  lockCaption: { fontFamily: FONTS.body, fontSize: 10, color: 'rgba(255,255,255,0.8)' },
  comingSoon: { textAlign: 'center', fontFamily: FONTS.body, fontSize: 12, color: COLORS.muted },
  sectionTitle: { paddingHorizontal: 4, fontFamily: FONTS.bodySemiBold, fontSize: 13, color: COLORS.ink },
  steps: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  step: { width: '48%', minHeight: 92, padding: 14, borderRadius: 20, backgroundColor: COLORS.surface, gap: 8 },
  stepNumber: { fontFamily: FONTS.display, fontSize: 13, color: '#B9B6AE' },
  stepText: { fontFamily: FONTS.body, fontSize: 13, lineHeight: 17, color: COLORS.ink },
});
