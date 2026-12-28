import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ANALYTICS_EVENTS, track } from '../analytics/track';
import { BottomSheet, setAfterSheetClosed } from '../components/bottom-sheet';
import { ChevronDownIcon, ExportIcon, PlusIcon } from '../components/icons';
import { SwipeRow } from '../components/swipe-row';
import { getCapitalized, getEuroText, getMoneyText } from '../format';
import { useStrings } from '../i18n/strings-context';
import { getReportHtml, type ReportFormat } from '../report/report-html';
import { getSampleProfile, getSampleTrips } from '../report/sample-report';
import { setReportShared } from '../report/share-report';
import type { TripChanges } from '../storage/database';
import { getRateAt } from '../country/country';
import type { Profile } from '../storage/profile';
import { COLORS, FONTS } from '../theme';
import { getDefaultAddDay, getIsCounted, getMonthKey } from '../trips/month';
import { getMonthPeriod, getMonthReports, getPeriodId, getPeriodOptions, getPeriodTotals, getPeriodTrips, getRoundedCents, type ReportPeriod } from '../trips/report-period';
import type { Trip } from '../trips/trip';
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

const PDF_LABEL = 'PDF';
const CSV_LABEL = 'Excel (CSV)';

const getPeriodAddDay = (period: ReportPeriod, now: number): number => {
  if (period.kind === 'month') {
    return getDefaultAddDay(period, now);
  }
  return getMonthPeriod(now).year === period.year ? now : new Date(period.year, LAST_MONTH, 1, NOON_HOUR).getTime();
};

const LAST_MONTH = 11;
const NOON_HOUR = 12;

export const ReportScreen = ({ trips, profile, onBack, onTripChanged, onTripRemoved, onProfileChanged, onTripAdded, isSampleOpened, odometer }: ReportScreenProps) => {
  const strings = useStrings();
  const insets = useSafeAreaInsets();
  const [openedAt] = useState(() => Date.now());
  const [period, setPeriod] = useState<ReportPeriod>(() => getMonthPeriod(Date.now()));
  const [sampleTrips, setSampleTrips] = useState<Trip[] | null>(() => (isSampleOpened ? getSampleTrips(getMonthKey(Date.now()), strings.purposes, profile.country) : null));
  const [openTripId, setOpenTripId] = useState<number | null>(null);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [openSheet, setOpenSheet] = useState<'period' | 'export' | null>(null);
  const [detailsFormat, setDetailsFormat] = useState<ReportFormat | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [addDay, setAddDay] = useState<number | null>(null);
  const isSample = sampleTrips !== null;
  const shownTrips = [...(sampleTrips ?? getPeriodTrips(trips, period))].sort((left, right) => right.startedAt - left.startedAt);
  const openTrip = shownTrips.find((trip) => trip.id === openTripId) ?? null;
  const reports = getMonthReports(shownTrips, period, profile);
  const totals = getPeriodTotals(reports);
  const countedTrips = shownTrips.filter(getIsCounted);
  const getMonthName = (month: number): string => getCapitalized(strings.months[month] ?? '');
  const periodTitle = period.kind === 'year' ? strings.getYearTitle(period.year) : `${getMonthName(period.month)} ${period.year}`;

  const share = async (reportProfile: Profile, format: ReportFormat) => {
    setIsBusy(true);
    try {
      await setReportShared(shownTrips, reportProfile, period, format);
      track(ANALYTICS_EVENTS.reportSent, { trips: countedTrips.length, km: Math.round(totals.workKm), format, period: period.kind });
    } finally {
      setIsBusy(false);
    }
  };

  const exportReport = (format: ReportFormat) => {
    if (getIsReportProfileMissing(profile)) {
      setDetailsFormat(format);
      return;
    }
    void share(profile, format);
  };

  const openExport = () => {
    if (isSample) {
      setPreviewHtml(getReportHtml(shownTrips, getSampleProfile(profile), period, openedAt));
      return;
    }
    setOpenSheet('export');
  };

  const saveDetails = (savedProfile: Profile, format: ReportFormat) => {
    setDetailsFormat(null);
    onProfileChanged();
    setAfterSheetClosed(() => void share(savedProfile, format));
  };

  const getPeriodLabel = (option: ReportPeriod): string => {
    if (option.kind === 'year') {
      return strings.getWholeYear(option.year);
    }
    return option.year === getMonthKey(openedAt).year ? getMonthName(option.month) : `${getMonthName(option.month)} ${option.year}`;
  };

  const periodOptions = getPeriodOptions(trips, openedAt).map((option) => ({
    key: getPeriodId(option),
    label: getPeriodLabel(option),
    isSelected: getPeriodId(option) === getPeriodId(period),
    onSelect: () => setPeriod(option),
  }));

  const openSample = () => {
    track(ANALYTICS_EVENTS.sampleReportOpened);
    if (period.kind === 'month') {
      setSampleTrips(getSampleTrips(period, strings.purposes, profile.country));
    }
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

  const isExportDisabled = isBusy || countedTrips.length === 0;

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
          <Pressable accessibilityRole="button" accessibilityLabel={isSample ? strings.close : strings.home} onPress={goBack} hitSlop={12} style={reportStyles.back}>
            <Text style={reportStyles.backText}>‹</Text>
          </Pressable>
          <View style={[reportStyles.actions, isSample ? reportStyles.sampleActions : null]}>
            {isSample ? null : (
              <Pressable accessibilityRole="button" accessibilityLabel={strings.addTripButton} onPress={() => setAddDay(getPeriodAddDay(period, Date.now()))} style={reportStyles.action}>
                <PlusIcon />
              </Pressable>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={strings.exportTitle}
              accessibilityState={{ disabled: isExportDisabled }}
              disabled={isExportDisabled}
              onPress={openExport}
              style={[reportStyles.action, isExportDisabled ? reportStyles.disabled : null]}
            >
              <ExportIcon />
            </Pressable>
          </View>
        </View>
        <Pressable accessibilityRole="button" disabled={isSample} onPress={() => setOpenSheet('period')} hitSlop={10} style={reportStyles.periodRow}>
          <Text style={reportStyles.period}>{periodTitle}</Text>
          {isSample ? null : <ChevronDownIcon />}
        </Pressable>
        <Text style={reportStyles.sum} numberOfLines={1} adjustsFontSizeToFit>{`${getEuroText(totals.compensationEur)} €`}</Text>
        {shownTrips.length === 0 ? (
          <View style={reportStyles.empty}>
            <Text style={reportStyles.emptyTitle}>{strings.noTripsYet}</Text>
            <Text style={reportStyles.small}>{strings.noTripsHint}</Text>
            <Pressable accessibilityRole="button" onPress={() => openSample()} hitSlop={8}>
              <Text style={reportStyles.link}>{strings.showSample}</Text>
            </Pressable>
          </View>
        ) : null}
        <View style={reportStyles.rows}>
          {period.kind === 'year' ? reports.map((report) => (
            <Pressable key={getPeriodId(report.period)} accessibilityRole="button" onPress={() => setPeriod(report.period)} style={reportStyles.row}>
              <Text style={reportStyles.route}>{getMonthName(report.period.month)}</Text>
              <Text style={reportStyles.amount}>{`${getMoneyText(getRoundedCents(report.summary.compensationEur))} €`}</Text>
            </Pressable>
          )) : shownTrips.map((trip) => {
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
                <View style={reportStyles.row}>
                  <Text style={[reportStyles.route, isCounted ? null : reportStyles.faint]} numberOfLines={1}>{`${trip.startLabel || '…'} → ${trip.endLabel || '…'}`}</Text>
                  <Text style={isCounted ? reportStyles.amount : reportStyles.notCounted}>{isCounted ? `${getMoneyText(getRoundedCents(trip.distanceKm * getRateAt(profile, trip.startedAt)))} €` : strings.notCountedShort}</Text>
                </View>
              </SwipeRow>
            );
          })}
        </View>
      </ScrollView>
      {isSample ? (
        <View style={[reportStyles.ribbonFrame, { top: insets.top }]}>
          <Text style={reportStyles.ribbon}>{strings.sampleTag}</Text>
        </View>
      ) : null}
      <TripDetailSheet trip={openTrip} payRule={profile} isSample={isSample} onClose={() => setOpenTripId(null)} onChange={changeTrip} onRemove={removeTrip} />
      <ReportPreview html={previewHtml} title={periodTitle} onClose={() => setPreviewHtml(null)} />
      <ReportDetailsSheet
        profile={detailsFormat === null ? null : profile}
        onClose={() => setDetailsFormat(null)}
        onSaved={(savedProfile) => (detailsFormat === null ? undefined : saveDetails(savedProfile, detailsFormat))}
      />
      {openSheet === 'period' ? <BottomSheet title={strings.periodTitle} closeLabel={strings.close} options={periodOptions} onClose={() => setOpenSheet(null)} /> : null}
      {openSheet === 'export' ? (
        <BottomSheet
          title={strings.exportTitle}
          closeLabel={strings.close}
          onClose={() => setOpenSheet(null)}
          options={[
            { key: 'pdf', label: PDF_LABEL, onSelect: () => exportReport('pdf') },
            { key: 'csv', label: CSV_LABEL, onSelect: () => exportReport('csv') },
          ]}
        />
      ) : null}
      {addDay !== null ? (
        <AddTripSheet
          trips={trips}
          odometer={odometer}
          payRule={profile}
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
  back: { width: 44, height: 44, justifyContent: 'center' },
  backText: { fontFamily: FONTS.regular, fontSize: 32, lineHeight: 36, color: COLORS.muted },
  actions: { flexDirection: 'row' },
  sampleActions: { marginRight: 84 },
  action: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.3 },
  periodRow: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6 },
  period: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.muted },
  sum: { fontFamily: FONTS.number, fontSize: 48, lineHeight: 56, letterSpacing: -1.6, color: COLORS.ink },
  small: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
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
  rows: { marginTop: 6 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 56, borderTopWidth: 1, borderTopColor: COLORS.softLine },
  route: { flexShrink: 1, fontFamily: FONTS.regular, fontSize: 17, color: COLORS.ink },
  amount: { fontFamily: FONTS.semibold, fontSize: 17, color: COLORS.ink },
  notCounted: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.faint },
  faint: { color: COLORS.faint },
});
