import { useEffect, useState } from 'react';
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
import AuroraWidget from '../widgets/AuroraWidget';
import { getWidgetProps } from '../widgets/widget-props';
import { COLORS, FONTS, SPACING } from '../constants/theme';

const ICON_SIZE = 20;

const SettingsIcon = () => (
  <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke={COLORS.ink} strokeWidth={1.6} strokeLinecap="round">
    <Path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
    <Circle cx={16} cy={7} r={2} />
    <Circle cx={10} cy={17} r={2} />
  </Svg>
);

export const HomeScreen = () => {
  const { strings, locale } = useI18n();
  const { data, isPending, isError, refetch, isRefetching } = useForecast();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    if (!data) {
      return;
    }
    const verdict = getVerdict(data.forecast.nights, { strings, locale, isSouthern: data.isSouthern });
    AuroraWidget.updateSnapshot(getWidgetProps({ nights: data.forecast.nights, verdict, placeName: data.placeName, locale }));
  }, [data, strings, locale]);

  if (isPending || isError || !data) {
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

  const verdict = getVerdict(data.forecast.nights, { strings, locale, isSouthern: data.isSouthern });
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
          <Pressable accessibilityRole="button" accessibilityLabel={strings.settings} onPress={() => setIsSettingsOpen(true)} style={styles.headerButton}>
            <SettingsIcon />
          </Pressable>
          <Text style={styles.place}>{data.placeName}</Text>
          <View style={styles.headerButton} />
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
  headerButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  place: { fontFamily: FONTS.body, fontSize: 15, color: COLORS.muted },
  arch: { marginTop: 28, alignItems: 'center' },
  copy: { marginTop: 36, alignItems: 'center', gap: 12 },
  title: { fontFamily: FONTS.display, fontSize: 54, lineHeight: 58, color: COLORS.ink, textAlign: 'center' },
  subtitle: { fontFamily: FONTS.body, fontSize: 17, lineHeight: 24, color: COLORS.muted, textAlign: 'center' },
  week: { marginTop: 'auto', paddingTop: 32, gap: 16 },
  weekLabel: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.faint, textAlign: 'center' },
});
