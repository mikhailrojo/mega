import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSnapshot } from '../hooks/use-snapshot';
import { useStrings } from '../settings/SettingsProvider';
import { COLORS, FONTS, SPACING } from '../constants/theme';
import { FightCard } from '../components/FightCard';
import { EMPTY_WIDGET_PROPS, getCurrentHourProps } from '../widgets/widget-props';

type WidgetSize = 'small' | 'medium' | 'lock';


const LOCK_BACKGROUND = '#23262D';
const PREVIEW_BACKGROUND = '#E9E7E1';

export const WidgetsScreen = () => {
  const strings = useStrings();
  const sizeOptions: { size: WidgetSize; label: string }[] = [
    { size: 'small', label: strings.sizeSmall },
    { size: 'medium', label: strings.sizeMedium },
    { size: 'lock', label: strings.sizeLock },
  ];
  const { data: snapshot } = useSnapshot();
  const [selectedSize, setSelectedSize] = useState<WidgetSize>('small');
  const widget = snapshot ? getCurrentHourProps(snapshot, strings, new Date()) : EMPTY_WIDGET_PROPS;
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
                <Text style={styles.lockCaption}>EE·FI</Text>
                <Text style={styles.lockValue}>{widget.ratioLabel}</Text>
                <Text style={styles.lockCaption}>{widget.ratioCaption}</Text>
              </View>
              <View style={styles.lockRectangle}>
                <View>
                  <Text style={styles.lockCaption}>EE</Text>
                  <Text style={styles.lockBigNumber}>{widget.homeCents}</Text>
                </View>
                <Text style={styles.lockRectangleTitle}>VS</Text>
                <View style={styles.lockRight}>
                  <Text style={styles.lockCaption}>FI</Text>
                  <Text style={styles.lockBigNumber}>{widget.neighbourCents}</Text>
                </View>
              </View>
            </View>
          ) : (
<FightCard size={selectedSize === 'medium' ? 'medium' : 'small'} widget={widget} />
          )}
        </View>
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
  lockRow: { flexDirection: 'row', gap: 14 },
  lockRectangleTitle: { fontFamily: FONTS.bodySemiBold, fontSize: 14, color: COLORS.white },
  lockRectangle: { width: 172, height: 76, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.16)', paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  lockBigNumber: { fontFamily: FONTS.displayBold, fontSize: 22, color: COLORS.white },
  lockRight: { alignItems: 'flex-end' },
  lockCircle: { width: 76, height: 76, borderRadius: 38, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
  lockValue: { fontFamily: FONTS.bodySemiBold, fontSize: 18, color: COLORS.white },
  lockCaption: { fontFamily: FONTS.body, fontSize: 10, color: 'rgba(255,255,255,0.8)' },
  sectionTitle: { paddingHorizontal: 4, fontFamily: FONTS.bodySemiBold, fontSize: 13, color: COLORS.ink },
  steps: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  step: { width: '48%', minHeight: 92, padding: 14, borderRadius: 20, backgroundColor: COLORS.surface, gap: 8 },
  stepNumber: { fontFamily: FONTS.display, fontSize: 13, color: '#B9B6AE' },
  stepText: { fontFamily: FONTS.body, fontSize: 13, lineHeight: 17, color: COLORS.ink },
});
