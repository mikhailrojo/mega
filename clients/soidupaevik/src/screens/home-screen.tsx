import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ReportIcon, SlidersIcon } from '../components/icons';
import { Button } from '../components/ui';
import { getRateAt } from '../country/country';
import { getEuroText, getGroupedNumber, getKmText } from '../format';
import { getActivityMinutesText } from '../live-activity/live-activity';
import { useStrings } from '../i18n/strings-context';
import type { Profile } from '../storage/profile';
import { COLORS, FONTS } from '../theme';
import { getMonthKey, getMonthSummary } from '../trips/month';
import { getIsStale } from '../trips/auto-detection';
import type { AutoTripState, ManualTripState, Trip } from '../trips/trip';
import { getAutoTripState, getManualTripState, setAutoActivityRefreshed, setManualActivityRefreshed } from '../trips/trip-service';

const POLL_INTERVAL_MS = 2000;
const PERCENT = 100;
const CENTS = 100;

export type HomeHint = {
  text: string;
  actionLabel: string;
  onAction: () => void;
  onDismiss: (() => void) | null;
};

type HomeScreenProps = {
  trips: Trip[];
  profile: Profile;
  hint: HomeHint | null;
  offerNote: string;
  onStartTrip: () => void;
  onFinishTrip: () => void;
  onFinishAutoTrip: () => void;
  onTripEnded: () => void;
  odometer: number;
  onOpenReports: () => void;
  onOpenSampleReport: () => void;
  onOpenSettings: () => void;
};

const getRoundedEuro = (euro: number): string => getEuroText(Math.round(euro * CENTS) / CENTS);

type LiveTrip = {
  startedAt: number;
  distanceKm: number;
  odometerStart: number;
  manualState: ManualTripState | null;
};

const getLiveTrip = (manualState: ManualTripState | null, autoState: AutoTripState | null, odometer: number, now: number): LiveTrip | null => {
  if (manualState !== null && manualState.endedAt === undefined) {
    return { startedAt: manualState.startedAt, distanceKm: manualState.distanceKm, odometerStart: manualState.odometerStart, manualState };
  }
  if (autoState !== null && !getIsStale(autoState, now)) {
    return { startedAt: autoState.startedAt, distanceKm: autoState.distanceKm, odometerStart: odometer, manualState: null };
  }
  return null;
};

const useLiveTrip = (odometer: number): { liveTrip: LiveTrip | null; now: number } => {
  const [liveTrip, setLiveTrip] = useState<LiveTrip | null>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    const load = async () => {
      const manualState = await getManualTripState();
      const autoState = await getAutoTripState();
      const currentTime = Date.now();
      const currentLiveTrip = getLiveTrip(manualState, autoState, odometer, currentTime);
      setLiveTrip(currentLiveTrip);
      setNow(currentTime);
      if (manualState !== null) {
        if (manualState.endedAt === undefined) {
          await setManualActivityRefreshed(manualState);
        }
        return;
      }
      if (autoState !== null && currentLiveTrip !== null) {
        await setAutoActivityRefreshed(autoState);
      }
    };
    void load();
    const timer = setInterval(() => void load(), POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [odometer]);
  return { liveTrip, now };
};

export const HomeScreen = ({ trips, profile, hint, offerNote, onStartTrip, onFinishTrip, onFinishAutoTrip, onTripEnded, odometer, onOpenReports, onOpenSampleReport, onOpenSettings }: HomeScreenProps) => {
  const strings = useStrings();
  const insets = useSafeAreaInsets();
  const [monthKey] = useState(() => getMonthKey(Date.now()));
  const summary = getMonthSummary(trips, monthKey, profile);
  const isFirstLaunch = trips.length === 0;
  const { liveTrip, now } = useLiveTrip(odometer);
  const isTripRunning = liveTrip !== null;
  const wasTripRunning = useRef(false);
  useEffect(() => {
    if (wasTripRunning.current && !isTripRunning) {
      onTripEnded();
    }
    wasTripRunning.current = isTripRunning;
  }, [isTripRunning, onTripEnded]);
  return (
    <View style={[homeStyles.screen, { paddingTop: insets.top + 12 }]}>
      <View style={homeStyles.topBar}>
        <Pressable accessibilityRole="button" onPress={onOpenReports} style={homeStyles.reportsButton}>
          <ReportIcon />
          <Text style={homeStyles.reportsText}>{strings.reports}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={strings.settings} onPress={onOpenSettings} style={homeStyles.roundButton}>
          <SlidersIcon />
        </Pressable>
      </View>
      <View style={homeStyles.content}>
        <Text style={homeStyles.label}>{strings.getMonthInReport(strings.months[monthKey.month] ?? '')}</Text>
        <Text style={homeStyles.sum} adjustsFontSizeToFit numberOfLines={1}>{`${getRoundedEuro(summary.compensationEur)} €`}</Text>
        <View style={homeStyles.stats}>
          <View>
            <Text style={homeStyles.label}>{strings.km}</Text>
            <Text style={homeStyles.statValue}>{getKmText(summary.workKm)}</Text>
          </View>
          <View>
            <Text style={homeStyles.label}>{strings.tripsLabel}</Text>
            <Text style={homeStyles.statValue}>{summary.workTrips}</Text>
          </View>
          {summary.leftEur === null ? null : (
            <View>
              <Text style={homeStyles.label}>{strings.limitLeft}</Text>
              <Text style={homeStyles.statValue}>{`${getRoundedEuro(summary.leftEur)} €`}</Text>
            </View>
          )}
        </View>
        {summary.limitShare === null ? null : (
          <View style={homeStyles.progressTrack}>
            <View style={[homeStyles.progressFill, { width: `${Math.round(summary.limitShare * PERCENT)}%` }]} />
          </View>
        )}
      </View>
      <View style={[homeStyles.footer, { paddingBottom: insets.bottom + 12 }]}>
        {liveTrip !== null ? (
          <>
            <View style={homeStyles.live}>
              <View style={homeStyles.liveHeader}>
                <View style={homeStyles.liveDot} />
                <Text style={homeStyles.label}>{strings.getTripRunning(getActivityMinutesText(liveTrip.startedAt, now, strings.minutes))}</Text>
              </View>
              <View style={homeStyles.liveRow}>
                <View>
                  <Text style={homeStyles.liveKm}>{`${getKmText(liveTrip.distanceKm)} ${strings.km}`}</Text>
                  <Text style={homeStyles.liveEuro}>{`+${getRoundedEuro(liveTrip.distanceKm * getRateAt(profile, liveTrip.startedAt))} €`}</Text>
                </View>
                <Text style={homeStyles.label}>{strings.getStartOdometer(getGroupedNumber(liveTrip.odometerStart))}</Text>
              </View>
            </View>
            <Button title={strings.finishTrip} variant="accent" onPress={() => (liveTrip.manualState === null ? onFinishAutoTrip() : onFinishTrip())} />
          </>
        ) : (
          <>
            {hint !== null ? (
              <View style={homeStyles.hint}>
                <Text style={[homeStyles.hintText, hint.onDismiss === null && homeStyles.hintTextCentered]}>
                  {`${hint.text} `}
                  <Text accessibilityRole="button" onPress={hint.onAction} suppressHighlighting style={homeStyles.hintAction}>
                    {hint.actionLabel}
                  </Text>
                </Text>
                {hint.onDismiss === null ? null : (
                  <Pressable accessibilityRole="button" accessibilityLabel={strings.close} onPress={hint.onDismiss} hitSlop={12}>
                    <Text style={homeStyles.hintClose}>×</Text>
                  </Pressable>
                )}
              </View>
            ) : null}
            {hint === null && offerNote !== '' ? <Text style={homeStyles.offerNote}>{offerNote}</Text> : null}
            <Button title={strings.startTrip} onPress={onStartTrip} />
            {isFirstLaunch ? (
              <Pressable accessibilityRole="button" onPress={onOpenSampleReport} style={homeStyles.ghost}>
                <Text style={homeStyles.ghostText}>{strings.viewReports}</Text>
              </Pressable>
            ) : null}
          </>
        )}
      </View>
    </View>
  );
};

const homeStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 22 },
  reportsButton: { height: 40, borderRadius: 20, backgroundColor: COLORS.chip, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 14 },
  reportsText: { fontFamily: FONTS.medium, fontSize: 15, color: COLORS.ink },
  roundButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.chip, alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1, paddingHorizontal: 22, paddingTop: 28, gap: 10 },
  label: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  sum: { fontFamily: FONTS.number, fontSize: 64, lineHeight: 74, letterSpacing: -2, color: COLORS.ink },
  stats: { flexDirection: 'row', gap: 24 },
  statValue: { fontFamily: FONTS.semibold, fontSize: 20, lineHeight: 26, color: COLORS.ink },
  progressTrack: { height: 4, borderRadius: 2, backgroundColor: COLORS.line, overflow: 'hidden', marginTop: 6 },
  progressFill: { height: 4, backgroundColor: COLORS.accent },
  hint: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingHorizontal: 2 },
  hintText: { flex: 1, fontFamily: FONTS.regular, fontSize: 13, lineHeight: 18, color: COLORS.muted },
  hintTextCentered: { textAlign: 'center' },
  hintAction: { fontFamily: FONTS.medium, color: COLORS.accent },
  hintClose: { fontFamily: FONTS.regular, fontSize: 17, lineHeight: 18, color: COLORS.faint },
  offerNote: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted, textAlign: 'center' },
  footer: { paddingHorizontal: 22, paddingTop: 8, gap: 10 },
  ghost: { height: 42, borderRadius: 13, backgroundColor: COLORS.chip, alignItems: 'center', justifyContent: 'center' },
  ghostText: { fontFamily: FONTS.medium, fontSize: 15, color: COLORS.ink },
  live: { borderTopWidth: 1, borderTopColor: COLORS.softLine, paddingTop: 12, gap: 4 },
  liveHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.accent },
  liveRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  liveKm: { fontFamily: FONTS.number, fontSize: 44, lineHeight: 50, letterSpacing: -1.4, color: COLORS.ink },
  liveEuro: { fontFamily: FONTS.semibold, fontSize: 17, color: COLORS.accent },
});
