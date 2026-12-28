import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ANALYTICS_EVENTS, track } from '../analytics/track';
import { SwipeRow } from '../components/swipe-row';
import { Button } from '../components/ui';
import { getCapitalized, getEuroText, getKmText, getTimeText } from '../format';
import { useStrings } from '../i18n/strings-context';
import { getReportHtml } from '../report/report-html';
import { getSampleProfile, getSampleTrips } from '../report/sample-report';
import { setReportShared } from '../report/share-report';
import type { TripChanges } from '../storage/database';
import { COUNTRY_RULES } from '../country/country';
import type { Profile } from '../storage/profile';
import { COLORS, FONTS } from '../theme';
import { getDayGroups, getDefaultAddDay, getIsCounted, getMonthKey, getMonthSummary, getMonthTrips, getShiftedMonth } from '../trips/month';
import { ADDED_SOURCE, type Trip } from '../trips/trip';
import { AddTripSheet } from './add-trip-sheet';
import { getIsReportProfileMissing, ReportDetailsSheet } from './report-details-sheet';
import { ReportPreview } from './report-preview';
import { TripDetailSheet } from './trip-detail-sheet';

type ReportScreenProps = {
  trips: Trip[];
  profile: Profile;
  onBack: () => void;
  onTripChanged: (trip: Trip, changes: TripChanges) => Promise<undefined>;
  onTripRemoved: (trip: Trip) => Promise<undefined>;
  onProfileChanged: () => void;
  onTripAdded: () => void;
  isSampleOpened: boolean;
  odometer: number;
};

const CENTS = 100;

const getRoundedEuro = (euro: number): string => getEuroText(Math.round(euro * CENTS) / CENTS);

const getCurrentReportHtml = (...args: Parameters<typeof getReportHtml> extends [...infer Head, number] ? Head : never): string => getReportHtml(...args, Date.now());

export const ReportScreen = ({ trips, profile, onBack, onTripChanged, onTripRemoved, onProfileChanged, onTripAdded, isSampleOpened, odometer }: ReportScreenProps) => {
  const strings = useStrings();
  const insets = useSafeAreaInsets();
  const [monthKey, setMonthKey] = useState(() => getMonthKey(Date.now()));
  const [sampleTrips, setSampleTrips] = useState<Trip[] | null>(() => (isSampleOpened ? getSampleTrips(getMonthKey(Date.now()), strings.purposes) : null));
  const [openTripId, setOpenTripId] = useState<number | null>(null);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [isDetailsAsked, setIsDetailsAsked] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [addDay, setAddDay] = useState<number | null>(null);
  const isSample = sampleTrips !== null;
  const shownTrips = sampleTrips ?? getMonthTrips(trips, monthKey);
  const openTrip = shownTrips.find((trip) => trip.id === openTripId) ?? null;
  const reportProfile = isSample ? getSampleProfile(profile) : profile;
  const summary = getMonthSummary(shownTrips, monthKey, profile.ratePerKm, COUNTRY_RULES[profile.country].monthlyLimitEur);
  const countedTrips = shownTrips.filter(getIsCounted);
  const totals = { workKm: summary.workKm, compensationEur: summary.compensationEur };
  const monthTitle = `${getCapitalized(strings.months[monthKey.month] ?? '')} ${monthKey.year}`;

  const openPreview = (previewProfile: Profile) => setPreviewHtml(getCurrentReportHtml(countedTrips, previewProfile, monthKey, totals));

  const askSend = () => {
    if (!isSample && getIsReportProfileMissing(profile)) {
      setIsDetailsAsked(true);
      return;
    }
    openPreview(reportProfile);
  };

  const share = async () => {
    setIsBusy(true);
    try {
      await setReportShared(countedTrips, reportProfile, monthKey, totals);
      track(ANALYTICS_EVENTS.reportSent, { trips: countedTrips.length, km: Math.round(summary.workKm) });
    } finally {
      setIsBusy(false);
    }
  };

  const saveDetails = (savedProfile: Profile) => {
    setIsDetailsAsked(false);
    onProfileChanged();
    openPreview(savedProfile);
  };

  const openSample = () => {
    track(ANALYTICS_EVENTS.sampleReportOpened);
    setSampleTrips(getSampleTrips(monthKey, strings.purposes));
  };

  const shiftMonth = (shift: number) => {
    setSampleTrips(null);
    setMonthKey(getShiftedMonth(monthKey, shift));
  };

  const changeTrip = async (trip: Trip, changes: TripChanges): Promise<undefined> => {
    if (sampleTrips === null) {
      return onTripChanged(trip, changes);
    }
    setSampleTrips(sampleTrips.map((sampleTrip) => (sampleTrip.id === trip.id ? { ...sampleTrip, ...changes } : sampleTrip)));
    return undefined;
  };

  const removeTrip = async (trip: Trip): Promise<undefined> => {
    if (sampleTrips === null) {
      return onTripRemoved(trip);
    }
    setSampleTrips(sampleTrips.filter((sampleTrip) => sampleTrip.id !== trip.id));
    return undefined;
  };

  const confirmRemove = (trip: Trip) =>
    Alert.alert(strings.deleteTrip, strings.deleteConfirm, [
      { text: strings.cancel, style: 'cancel' },
      { text: strings.deleteAction, style: 'destructive', onPress: () => void removeTrip(trip) },
    ]);

  const goBack = () => {
    if (isSample && !isSampleOpened) {
      setSampleTrips(null);
      return;
    }
    onBack();
  };

  return (
    <View style={[reportStyles.screen, { paddingTop: insets.top + 12 }]}>
      <ScrollView contentContainerStyle={reportStyles.content}>
        <View style={reportStyles.topRow}>
          <Pressable accessibilityRole="button" onPress={goBack} hitSlop={12} style={reportStyles.back}>
            <Text style={reportStyles.backText}>{`‹ ${isSample ? strings.close : strings.home}`}</Text>
          </Pressable>
          {isSample ? null : (
            <Pressable accessibilityRole="button" accessibilityLabel={strings.addTripButton} onPress={() => setAddDay(getDefaultAddDay(monthKey, Date.now()))} style={reportStyles.add}>
              <Text style={reportStyles.addText}>+</Text>
            </Pressable>
          )}
        </View>
        <View style={reportStyles.monthRow}>
          <Pressable accessibilityRole="button" accessibilityLabel={strings.previousMonth} onPress={() => shiftMonth(-1)} hitSlop={12}>
            <Text style={reportStyles.arrow}>‹</Text>
          </Pressable>
          <Text style={reportStyles.month}>{monthTitle}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={strings.nextMonth} onPress={() => shiftMonth(1)} hitSlop={12}>
            <Text style={reportStyles.arrow}>›</Text>
          </Pressable>
        </View>
        <View style={reportStyles.stats}>
          <View style={reportStyles.statCell}>
            <Text style={reportStyles.small}>{strings.inReport}</Text>
            <Text style={reportStyles.statValue} numberOfLines={1} adjustsFontSizeToFit>{`${getRoundedEuro(summary.compensationEur)} €`}</Text>
          </View>
          <View style={reportStyles.statCell}>
            <Text style={reportStyles.small}>{strings.km}</Text>
            <Text style={reportStyles.statValue} numberOfLines={1} adjustsFontSizeToFit>{getKmText(summary.workKm)}</Text>
          </View>
          <View style={reportStyles.statCell}>
            <Text style={reportStyles.small}>{strings.tripsLabel}</Text>
            <Text style={reportStyles.statValue} numberOfLines={1} adjustsFontSizeToFit>{strings.getTripsOf(summary.workTrips, summary.allTrips)}</Text>
          </View>
        </View>
        {shownTrips.length === 0 ? (
          <View style={reportStyles.empty}>
            <Text style={reportStyles.emptyTitle}>{strings.noTripsYet}</Text>
            <Text style={reportStyles.small}>{strings.noTripsHint}</Text>
            <Pressable accessibilityRole="button" onPress={() => openSample()} hitSlop={8}>
              <Text style={reportStyles.link}>{strings.showSample}</Text>
            </Pressable>
          </View>
        ) : null}
        {getDayGroups(shownTrips).map((group) => (
          <View key={group.dayStart}>
            <Text style={reportStyles.day}>{strings.getDayTitle(new Date(group.dayStart))}</Text>
            {group.trips.map((trip) => {
              const isCounted = getIsCounted(trip);
              return (
                <SwipeRow
                  key={trip.id}
                  rightSwipeLabel={strings.deleteAction}
                  leftSwipeLabel={isCounted ? strings.notCountedTitle : strings.countTitle}
                  onRightSwipe={() => confirmRemove(trip)}
                  onLeftSwipe={() => void changeTrip(trip, { kind: isCounted ? 'personal' : 'work' })}
                  onPress={() => setOpenTripId(trip.id)}
                >
                <View style={reportStyles.trip}>
                  <View style={reportStyles.tripText}>
                    <View style={reportStyles.routeRow}>
                      <Text style={[reportStyles.route, isCounted ? null : reportStyles.faint]} numberOfLines={1}>{`${trip.startLabel || '…'} → ${trip.endLabel || '…'}`}</Text>
                      {trip.source === ADDED_SOURCE ? <Text style={reportStyles.tag}>{strings.manualTag}</Text> : null}
                      {isCounted ? null : <Text style={reportStyles.tag}>{strings.notCountedTag}</Text>}
                    </View>
                    <Text style={reportStyles.small}>{`${getTimeText(trip.startedAt)}-${getTimeText(trip.endedAt)}${trip.purpose && isCounted ? ` · ${trip.purpose.toLowerCase()}` : ''}`}</Text>
                  </View>
                  <View style={reportStyles.tripRight}>
                    <Text style={[reportStyles.tripKm, isCounted ? null : reportStyles.faint]}>{`${getKmText(trip.distanceKm)} ${strings.km}`}</Text>
                    <Text style={reportStyles.small}>{isCounted ? `${getRoundedEuro(trip.distanceKm * profile.ratePerKm)} €` : '-'}</Text>
                  </View>
                </View>
                </SwipeRow>
              );
            })}
          </View>
        ))}
      </ScrollView>
      {shownTrips.length > 0 ? (
        <View style={[reportStyles.footer, { paddingBottom: insets.bottom + 12 }]}>
          {isSample ? (
            <Button title={strings.viewPdf} variant="outline" onPress={() => openPreview(reportProfile)} />
          ) : (
            <Button title={strings.sendReport} isDisabled={isBusy || countedTrips.length === 0} onPress={askSend} />
          )}
        </View>
      ) : null}
      {isSample ? (
        <View style={[reportStyles.ribbonFrame, { top: insets.top }]}>
          <Text style={reportStyles.ribbon}>{strings.sampleTag}</Text>
        </View>
      ) : null}
      <TripDetailSheet trip={openTrip} ratePerKm={profile.ratePerKm} isSample={isSample} onClose={() => setOpenTripId(null)} onChange={changeTrip} onRemove={removeTrip} />
      <ReportPreview html={previewHtml} title={monthTitle} isBusy={isBusy} onClose={() => setPreviewHtml(null)} onShare={isSample ? null : () => void share()} />
      <ReportDetailsSheet profile={isDetailsAsked ? profile : null} onClose={() => setIsDetailsAsked(false)} onSaved={saveDetails} />
      {addDay !== null ? (
        <AddTripSheet
          trips={trips}
          odometer={odometer}
          ratePerKm={profile.ratePerKm}
          defaultDay={addDay}
          onClose={() => setAddDay(null)}
          onSaved={() => {
            setAddDay(null);
            onTripAdded();
          }}
        />
      ) : null}
    </View>
  );
};

const reportStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 22, gap: 14, paddingBottom: 24 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  back: { alignSelf: 'flex-start', paddingVertical: 4 },
  add: { width: 44, height: 44, alignItems: 'flex-end', justifyContent: 'center' },
  addText: { fontFamily: FONTS.regular, fontSize: 28, lineHeight: 32, color: COLORS.muted },
  backText: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.muted },
  monthRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 6 },
  arrow: { fontFamily: FONTS.regular, fontSize: 30, color: COLORS.faint, paddingHorizontal: 2 },
  month: { fontFamily: FONTS.semibold, fontSize: 22, color: COLORS.ink },
  stats: { flexDirection: 'row', gap: 22, flexWrap: 'nowrap' },
  statCell: { flexShrink: 1 },
  small: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  statValue: { fontFamily: FONTS.number, fontSize: 23, lineHeight: 29, letterSpacing: -0.6, color: COLORS.ink },
  ribbonFrame: { position: 'absolute', right: 0, pointerEvents: 'none', width: 120, height: 120, overflow: 'hidden' },
  ribbon: {
    position: 'absolute',
    top: 26,
    right: -38,
    width: 170,
    paddingVertical: 5,
    transform: [{ rotate: '45deg' }],
    backgroundColor: COLORS.accent,
    color: COLORS.accentInk,
    textAlign: 'center',
    fontFamily: FONTS.semibold,
    fontSize: 13,
    overflow: 'hidden',
  },
  empty: { paddingVertical: 48, alignItems: 'center', gap: 6 },
  emptyTitle: { fontFamily: FONTS.medium, fontSize: 17, color: COLORS.ink },
  link: { fontFamily: FONTS.medium, fontSize: 15, color: COLORS.ground, textDecorationLine: 'underline', marginTop: 12 },
  day: { fontFamily: FONTS.medium, fontSize: 13, color: COLORS.muted, paddingTop: 10, paddingBottom: 2 },
  trip: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderTopWidth: 1, borderTopColor: COLORS.softLine },
  tripText: { flex: 1, gap: 2 },
  routeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  route: { flexShrink: 1, fontFamily: FONTS.medium, fontSize: 16, color: COLORS.ink },
  faint: { color: COLORS.faint },
  tag: { fontFamily: FONTS.medium, fontSize: 11, color: COLORS.muted, backgroundColor: COLORS.chip, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 1, overflow: 'hidden' },
  tripRight: { alignItems: 'flex-end', gap: 2 },
  tripKm: { fontFamily: FONTS.semibold, fontSize: 16, color: COLORS.ink },
  footer: { paddingHorizontal: 22, paddingTop: 8 },
});
