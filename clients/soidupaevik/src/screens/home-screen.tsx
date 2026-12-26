import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SwipeCard } from '../components/swipe-card';
import { Button, Muted } from '../components/ui';
import { getDateText, getEuroText, getKmText } from '../format';
import type { Strings } from '../i18n/strings';
import { useStrings } from '../i18n/strings-context';
import type { Profile } from '../storage/profile';
import { COLORS, FONTS } from '../theme';
import { getMonthKey, getMonthSummary } from '../trips/month';
import type { Trip } from '../trips/trip';

type HomeScreenProps = {
  trips: Trip[];
  profile: Profile;
  isTrackingHealthy: boolean;
  onStartTrip: () => void;
  onOpenTrip: (trip: Trip) => void;
  onClassify: (trip: Trip, isWork: boolean) => void;
  onOpenSettings: () => void;
  onEnableTracking: () => void;
};

const getTripSubtitle = (trip: Trip, strings: Strings): string => {
  const kindText = trip.kind === 'work' ? (trip.purpose || strings.work).toLowerCase() : strings.personal.toLowerCase();
  return `${getDateText(trip.startedAt)} · ${kindText}${trip.source === 'manual' ? ` · ${strings.manually}` : ''}`;
};

export const HomeScreen = ({ trips, profile, isTrackingHealthy, onStartTrip, onOpenTrip, onClassify, onOpenSettings, onEnableTracking }: HomeScreenProps) => {
  const strings = useStrings();
  const insets = useSafeAreaInsets();
  const [monthKey] = useState(() => getMonthKey(Date.now()));
  const summary = getMonthSummary(trips, monthKey, profile.ratePerKm);
  const pendingTrips = trips.filter((trip) => trip.kind === 'pending');
  const classifiedTrips = trips.filter((trip) => trip.kind !== 'pending');
  const carText = profile.carModel || profile.carPlate;
  return (
    <View style={homeStyles.screen}>
      <ScrollView contentContainerStyle={[homeStyles.content, { paddingTop: insets.top + 16 }]}>
        <View style={homeStyles.header}>
          <Text style={homeStyles.headerText}>{carText ? `${strings.months[monthKey.month]} · ${carText}` : strings.months[monthKey.month]}</Text>
          <Pressable accessibilityRole="button" onPress={onOpenSettings} hitSlop={12}>
            <Text style={homeStyles.headerLink}>{strings.settings}</Text>
          </Pressable>
        </View>
        {!isTrackingHealthy ? (
          <View style={homeStyles.problem}>
            <Text style={homeStyles.problemTitle}>{strings.trackingOffTitle}</Text>
            <Text style={homeStyles.problemText}>{strings.trackingOffText}</Text>
            <Pressable accessibilityRole="button" onPress={onEnableTracking} style={homeStyles.problemButton}>
              <Text style={homeStyles.problemButtonText}>{strings.trackingOffButton}</Text>
            </Pressable>
          </View>
        ) : null}
        <View style={homeStyles.summary}>
          <Text style={homeStyles.euro} adjustsFontSizeToFit numberOfLines={1}>{`${getEuroText(Math.round(summary.compensationEur))} €`}</Text>
          <Muted>{strings.monthWorkKm(getKmText(summary.workKm))}</Muted>
          <View style={homeStyles.progressTrack}>
            <View style={[homeStyles.progressFill, { width: `${Math.round(summary.limitShare * 100)}%` }]} />
          </View>
          <Text style={homeStyles.small}>{strings.monthLeft(getEuroText(Math.round(summary.leftEur)))}</Text>
        </View>
        {pendingTrips.length > 0 ? (
          <View style={homeStyles.section}>
            <View style={homeStyles.sectionHeader}>
              <Text style={homeStyles.small}>{`${strings.pending} · ${pendingTrips.length}`}</Text>
              <Text style={homeStyles.small}>{strings.swipeHint}</Text>
            </View>
            {pendingTrips.map((trip) => (
              <SwipeCard key={trip.id} trip={trip} ratePerKm={profile.ratePerKm} onClassify={onClassify} />
            ))}
          </View>
        ) : null}
        <View>
          <Text style={[homeStyles.small, homeStyles.listTitle]}>{strings.tabTrips}</Text>
          {classifiedTrips.length === 0 && pendingTrips.length === 0 ? (
            <View style={homeStyles.empty}>
              <Text style={homeStyles.emptyTitle}>{strings.noTrips}</Text>
              <Muted>{strings.noTripsHint}</Muted>
            </View>
          ) : null}
          {classifiedTrips.map((trip) => (
            <Pressable key={trip.id} accessibilityRole="button" onPress={() => onOpenTrip(trip)} style={homeStyles.tripRow}>
              <View style={[homeStyles.dot, { backgroundColor: trip.kind === 'work' ? COLORS.green : COLORS.personal }]} />
              <View style={homeStyles.tripText}>
                <Text style={homeStyles.tripRoute} numberOfLines={1}>{`${trip.startLabel || '…'} → ${trip.endLabel || '…'}`}</Text>
                <Text style={homeStyles.small}>{getTripSubtitle(trip, strings)}</Text>
              </View>
              <Text style={homeStyles.tripKm}>{getKmText(trip.distanceKm)}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <View style={homeStyles.footer}>
        <Button title={strings.startTrip} onPress={onStartTrip} />
      </View>
    </View>
  );
};

const homeStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 22, gap: 22, paddingBottom: 24 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  headerText: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.muted, textTransform: 'capitalize' },
  headerLink: { fontFamily: FONTS.medium, fontSize: 15, color: COLORS.ink },
  problem: { borderRadius: 16, backgroundColor: COLORS.warnSoft, padding: 16, gap: 8 },
  problemTitle: { fontFamily: FONTS.semibold, fontSize: 16, color: COLORS.warnInk },
  problemText: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 20, color: COLORS.warnInk },
  problemButton: { height: 44, borderRadius: 12, backgroundColor: COLORS.warnInk, alignItems: 'center', justifyContent: 'center' },
  problemButtonText: { fontFamily: FONTS.medium, fontSize: 15, color: COLORS.white },
  summary: { gap: 10 },
  euro: { fontFamily: FONTS.number, fontSize: 64, lineHeight: 76, letterSpacing: -2, color: COLORS.ink },
  progressTrack: { height: 6, borderRadius: 3, backgroundColor: COLORS.line, overflow: 'hidden' },
  progressFill: { height: 6, backgroundColor: COLORS.green },
  small: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  section: { gap: 8 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  listTitle: { paddingBottom: 6 },
  empty: { paddingVertical: 24, gap: 6 },
  emptyTitle: { fontFamily: FONTS.medium, fontSize: 18, color: COLORS.ink },
  tripRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, borderTopWidth: 1, borderTopColor: COLORS.softLine },
  dot: { width: 8, height: 8, borderRadius: 4 },
  tripText: { flex: 1 },
  tripRoute: { fontFamily: FONTS.medium, fontSize: 15, color: COLORS.ink },
  tripKm: { fontFamily: FONTS.number, fontSize: 20, lineHeight: 26, color: COLORS.ink },
  footer: { paddingHorizontal: 22, paddingVertical: 12 },
});
