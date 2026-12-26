import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { ArchWindow } from '../components/ArchWindow';
import { PrimaryButton } from '../components/Buttons';
import { WeekRow } from '../components/WeekRow';
import { useForecast } from '../hooks/use-forecast';
import { getVerdict } from '../forecast/verdict';
import { useI18n } from '../i18n/i18n-context';
import { SettingsSheet } from './settings/SettingsSheet';
import { WidgetsSheet } from './WidgetsSheet';
import { setWidgetSnapshots } from '../widgets/widget-snapshots';
import { getWidgetProps } from '../widgets/widget-props';
import { getIsNotificationPermissionGranted } from '../notifications/notifications';
import { COLORS, FONTS, SPACING } from '../constants/theme';

const ICON_SIZE = 20;

const SettingsIcon = () => (
  <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke={COLORS.ink} strokeWidth={1.6} strokeLinecap="round">
    <Path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
    <Circle cx={16} cy={7} r={2} />
    <Circle cx={10} cy={17} r={2} />
  </Svg>
);

const WidgetsIcon = () => (
  <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke={COLORS.ink} strokeWidth={1.6} strokeLinejoin="round">
    <Path d="M4 4h7v7H4zM4 15h16v5H4zM15 4h5v7h-5z" />
  </Svg>
);

const HelpIcon = () => (
  <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke={COLORS.ink} strokeWidth={1.6} strokeLinecap="round">
    <Circle cx={12} cy={12} r={9} />
    <Path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14" />
    <Circle cx={12} cy={17} r={0.6} fill={COLORS.ink} />
  </Svg>
);

type HomeScreenProps = {
  onShowIntro: () => void;
};

export const HomeScreen = ({ onShowIntro }: HomeScreenProps) => {
  const { strings, locale } = useI18n();
  const { data, isPending, isError, refetch, isRefetching } = useForecast();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isWidgetsOpen, setIsWidgetsOpen] = useState(false);
  const [areAlertsOn, setAreAlertsOn] = useState(false);

  useEffect(() => {
    getIsNotificationPermissionGranted().then(setAreAlertsOn);
  }, [data]);

  const verdict = useMemo(() => (data ? getVerdict(data.forecast.nights, { strings, locale, isSouthern: data.isSouthern, areAlertsOn }) : undefined), [data, strings, locale, areAlertsOn]);
  const widgetProps = useMemo(
    () => (data && verdict ? getWidgetProps({ nights: data.forecast.nights, verdict, placeName: data.placeName, locale }) : undefined),
    [data, verdict, locale],
  );

  useEffect(() => {
    if (widgetProps) {
      setWidgetSnapshots(widgetProps);
    }
  }, [widgetProps]);

  if (isPending || isError || !data || !verdict || !widgetProps) {
    return (
      <SafeAreaView style={styles.centered}>
        {isError ? (
          <>
            <Text style={styles.subtitle}>{strings.loadFailed}</Text>
            <View style={styles.retry}>
              <PrimaryButton label={strings.retry} onPress={() => refetch()} />
            </View>
          </>
        ) : (
          <>
            <ActivityIndicator color={COLORS.muted} />
            <Text style={styles.subtitle}>{strings.loading}</Text>
          </>
        )}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              refetch();
            }}
            tintColor={COLORS.muted}
          />
        }
      >
        <View style={styles.header}>
          <View style={styles.headerSide}>
            <Pressable accessibilityRole="button" accessibilityLabel={strings.settings} onPress={() => setIsSettingsOpen(true)} style={styles.headerButton}>
              <SettingsIcon />
            </Pressable>
          </View>
          <Text style={styles.place} numberOfLines={1}>
            {data.placeName}
          </Text>
          <View style={[styles.headerSide, styles.headerSideEnd]}>
            <Pressable accessibilityRole="button" accessibilityLabel={strings.widgets} onPress={() => setIsWidgetsOpen(true)} style={styles.headerButton}>
              <WidgetsIcon />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={strings.showIntro} onPress={onShowIntro} style={styles.headerButton}>
              <HelpIcon />
            </Pressable>
          </View>
        </View>
        <View style={styles.arch}>
          <ArchWindow nights={data.forecast.nights} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.title} accessibilityRole="header" adjustsFontSizeToFit numberOfLines={1}>
            {verdict.title}
          </Text>
          <Text style={styles.subtitle}>{verdict.subtitle}</Text>
        </View>
        <View style={styles.week}>
          <Text style={styles.weekLabel}>{strings.nextNights}</Text>
          <WeekRow nights={data.forecast.nights} />
        </View>
      </ScrollView>
      <WidgetsSheet isVisible={isWidgetsOpen} widget={widgetProps} onClose={() => setIsWidgetsOpen(false)} />
      <SettingsSheet
        isVisible={isSettingsOpen}
        placeName={data.placeName}
        onClose={() => setIsSettingsOpen(false)}
        onPreferencesChange={() => {
          refetch();
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.ground },
  content: { flexGrow: 1, paddingHorizontal: SPACING.screenHorizontal, paddingTop: SPACING.screenTop, paddingBottom: SPACING.screenBottom },
  centered: { flex: 1, backgroundColor: COLORS.ground, alignItems: 'center', justifyContent: 'center', gap: 14, paddingHorizontal: SPACING.screenHorizontal },
  retry: { alignSelf: 'stretch' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerSide: { width: 88, flexDirection: 'row' },
  headerSideEnd: { justifyContent: 'flex-end' },
  headerButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  place: { flex: 1, fontFamily: FONTS.body, fontSize: 15, color: COLORS.muted, textAlign: 'center' },
  arch: { marginTop: 28, alignItems: 'center' },
  copy: { marginTop: 36, alignItems: 'center', gap: 12 },
  title: { fontFamily: FONTS.display, fontSize: 54, lineHeight: 58, color: COLORS.ink, textAlign: 'center' },
  subtitle: { fontFamily: FONTS.body, fontSize: 17, lineHeight: 24, color: COLORS.muted, textAlign: 'center' },
  week: { marginTop: 'auto', paddingTop: 32, gap: 16 },
  weekLabel: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.faint, textAlign: 'center' },
});
