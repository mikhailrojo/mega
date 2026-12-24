import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Orb } from '../components/Orb';
import { PrimaryButton } from '../components/Buttons';
import { WeekRow } from '../components/WeekRow';
import { useForecast } from '../hooks/use-forecast';
import { getVerdict } from '../forecast/verdict';
import { getIsNotificationPermissionGranted, requestNotificationPermission } from '../notifications/notifications';
import { STRINGS } from '../constants/strings';
import { COLORS, FONTS, SPACING } from '../constants/theme';

const ORB_AREA_SIZE = 260;
const ORB_AURORA_SIZE = 250;
const ORB_QUIET_SIZE = 90;
const BELL_SIZE = 20;
const AURORA_VERDICTS = ['yes', 'maybe'];

const BellIcon = ({ isOff }: { isOff: boolean }) => (
  <Svg width={BELL_SIZE} height={BELL_SIZE} viewBox="0 0 24 24" fill="none" stroke={COLORS.ink} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <Path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" />
    {isOff && <Path d="M3 3l18 18" />}
  </Svg>
);

const useNotificationPermission = () => {
  const [isGranted, setIsGranted] = useState(true);
  useEffect(() => {
    getIsNotificationPermissionGranted().then(setIsGranted);
  }, []);
  const request = async () => setIsGranted(await requestNotificationPermission());
  return { isGranted, request };
};

export const HomeScreen = () => {
  const { data, isPending, isError, refetch, isRefetching } = useForecast();
  const notificationPermission = useNotificationPermission();

  if (isPending || isError || !data) {
    return (
      <SafeAreaView style={styles.centered}>
        {isError ? (
          <>
            <Text style={styles.subtitle}>{STRINGS.loadFailed}</Text>
            <View style={styles.retry}>
              <PrimaryButton label={STRINGS.retry} onPress={() => refetch()} />
            </View>
          </>
        ) : (
          <>
            <ActivityIndicator color={COLORS.muted} />
            <Text style={styles.subtitle}>{STRINGS.loading}</Text>
          </>
        )}
      </SafeAreaView>
    );
  }

  const verdict = getVerdict(data.forecast.nights);
  const isAurora = AURORA_VERDICTS.includes(verdict.kind);
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => {
              refetch();
            }} tintColor={COLORS.muted} />}
      >
        <View style={styles.header}>
          <View style={styles.headerSide} />
          <Text style={styles.place}>{data.placeName}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={STRINGS.notificationsLabel}
            onPress={notificationPermission.request}
            style={styles.headerSide}
          >
            <BellIcon isOff={!notificationPermission.isGranted} />
          </Pressable>
        </View>
        <View style={styles.orbArea}>
          <Orb size={isAurora ? ORB_AURORA_SIZE : ORB_QUIET_SIZE} isQuiet={!isAurora} isBreathing />
        </View>
        <View style={styles.copy}>
          <Text style={styles.title} accessibilityRole="header">
            {verdict.title}
          </Text>
          <Text style={styles.subtitle}>{verdict.subtitle}</Text>
        </View>
        <View style={styles.week}>
          <Text style={styles.weekLabel}>{STRINGS.nextNights}</Text>
          <WeekRow nights={data.forecast.nights} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.ground },
  content: { flexGrow: 1, paddingHorizontal: SPACING.screenHorizontal, paddingTop: SPACING.screenTop, paddingBottom: SPACING.screenBottom },
  centered: { flex: 1, backgroundColor: COLORS.ground, alignItems: 'center', justifyContent: 'center', gap: 14, paddingHorizontal: SPACING.screenHorizontal },
  retry: { alignSelf: 'stretch' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerSide: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  place: { fontFamily: FONTS.body, fontSize: 15, color: COLORS.muted },
  orbArea: { height: ORB_AREA_SIZE, marginTop: 40, alignItems: 'center', justifyContent: 'center' },
  copy: { marginTop: 40, alignItems: 'center', gap: 12 },
  title: { fontFamily: FONTS.display, fontSize: 54, lineHeight: 58, color: COLORS.ink, textAlign: 'center' },
  subtitle: { fontFamily: FONTS.body, fontSize: 17, lineHeight: 24, color: COLORS.muted, textAlign: 'center' },
  week: { marginTop: 'auto', paddingTop: 40, gap: 18 },
  weekLabel: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.faint, textAlign: 'center' },
});
