import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Muted } from '../components/ui';
import { getDateText, getEuroText, getGroupedNumber, getKmText } from '../format';
import { useStrings } from '../i18n/strings-context';
import { getSampleProfile, getSampleTrips } from '../report/sample-report';
import { getReportHtml } from '../report/report-html';
import { setReportMailed, setReportShared } from '../report/share-report';
import { ReportPreview } from './report-preview';
import { getStoredValue, setStoredValue } from '../storage/database';
import type { Profile } from '../storage/profile';
import { COLORS, FONTS } from '../theme';
import { getIsInMonth, getMonthKey, getMonthSummary, getShiftedMonth } from '../trips/month';
import type { Trip } from '../trips/trip';

const SAMPLE_HIDDEN_KEY = 'sample-report-hidden';

type ReportScreenProps = {
  trips: Trip[];
  profile: Profile;
  onOpenTrip: (trip: Trip) => void;
};

export const ReportScreen = ({ trips, profile, onOpenTrip }: ReportScreenProps) => {
  const strings = useStrings();
  const insets = useSafeAreaInsets();
  const [monthKey, setMonthKey] = useState(() => getMonthKey(Date.now()));
  const [isBusy, setIsBusy] = useState(false);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [isSampleHidden, setIsSampleHidden] = useState(true);
  useEffect(() => {
    void getStoredValue<boolean>(SAMPLE_HIDDEN_KEY).then((isHidden) => setIsSampleHidden(isHidden === true));
  }, []);
  const realWorkTrips = trips.filter((trip) => trip.kind === 'work' && getIsInMonth(trip, monthKey));
  const hasAnyWorkTrip = trips.some((trip) => trip.kind === 'work');
  const isSample = !isSampleHidden && !hasAnyWorkTrip;
  const workTrips = isSample ? getSampleTrips(monthKey, strings.purposes) : realWorkTrips;
  const reportProfile = isSample ? getSampleProfile(profile) : profile;
  const summary = getMonthSummary(workTrips, monthKey, profile.ratePerKm);
  const totals = { workKm: summary.workKm, compensationEur: summary.compensationEur };
  const isProfileMissing = !isSample && (profile.driverName === '' || profile.carPlate === '' || profile.companyName === '');
  const hideSample = async () => {
    setIsSampleHidden(true);
    await setStoredValue(SAMPLE_HIDDEN_KEY, true);
  };
  const run = async (action: () => Promise<undefined>) => {
    setIsBusy(true);
    try {
      await action();
    } finally {
      setIsBusy(false);
    }
  };
  return (
    <View style={reportStyles.screen}>
      <ScrollView contentContainerStyle={[reportStyles.content, { paddingTop: insets.top + 16 }]}>
        <View style={reportStyles.monthRow}>
          <Pressable accessibilityRole="button" accessibilityLabel={strings.previousMonth} onPress={() => setMonthKey(getShiftedMonth(monthKey, -1))} hitSlop={12}>
            <Text style={reportStyles.arrow}>‹</Text>
          </Pressable>
          <Text style={reportStyles.title}>{`${strings.report} · ${strings.months[monthKey.month]} ${monthKey.year}`}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={strings.nextMonth} onPress={() => setMonthKey(getShiftedMonth(monthKey, 1))} hitSlop={12}>
            <Text style={reportStyles.arrow}>›</Text>
          </Pressable>
        </View>
        <View style={reportStyles.cards}>
          <View style={reportStyles.card}>
            <Text style={reportStyles.cardNumber} adjustsFontSizeToFit numberOfLines={1}>
              {getKmText(summary.workKm)}
            </Text>
            <Text style={reportStyles.small}>{strings.kmWork}</Text>
          </View>
          <View style={reportStyles.card}>
            <Text style={reportStyles.cardNumber} adjustsFontSizeToFit numberOfLines={1}>{`${getEuroText(Math.round(summary.compensationEur * 100) / 100)} €`}</Text>
            <Text style={reportStyles.small}>{strings.toPay}</Text>
          </View>
        </View>
        {isSample ? (
          <View style={reportStyles.sample}>
            <Text style={reportStyles.sampleText}>{strings.sampleText}</Text>
            <Pressable accessibilityRole="button" onPress={() => void hideSample()} hitSlop={8}>
              <Text style={reportStyles.sampleLink}>{strings.sampleHide}</Text>
            </Pressable>
          </View>
        ) : null}
        {isProfileMissing ? (
          <View style={reportStyles.note}>
            <Text style={reportStyles.noteText}>{strings.reportMissing}</Text>
          </View>
        ) : (
          <Text style={reportStyles.small}>{strings.getReportMeta(reportProfile.driverName, `${reportProfile.carModel} ${reportProfile.carPlate}`.trim(), getEuroText(profile.ratePerKm))}</Text>
        )}
        {workTrips.length === 0 ? <Muted>{strings.noWorkTrips}</Muted> : null}
        {workTrips.map((trip) => (
          <Pressable key={trip.id} accessibilityRole="button" disabled={isSample} onPress={() => onOpenTrip(trip)} style={reportStyles.row}>
            <View style={reportStyles.rowTop}>
              <Text style={reportStyles.rowTitle}>{`${getDateText(trip.startedAt)} · ${trip.purpose || strings.work}${isSample ? ` · ${strings.sampleBadge}` : ''}`}</Text>
              <Text style={reportStyles.rowTitle}>{`${getKmText(trip.distanceKm)} ${strings.km}`}</Text>
            </View>
            <Text style={reportStyles.small} numberOfLines={1}>
              {strings.getRouteOdometer(`${trip.startLabel || '…'} → ${trip.endLabel || '…'}`, getGroupedNumber(trip.odometerStart), getGroupedNumber(trip.odometerEnd))}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={reportStyles.footer}>
        <View style={reportStyles.footerCell}>
          <Button
            title={strings.pdf}
            variant="outline"
            isDisabled={isBusy || workTrips.length === 0}
            onPress={() => setPreviewHtml(getReportHtml(workTrips, reportProfile, monthKey, totals, Date.now()))}
          />
        </View>
        <View style={reportStyles.footerCell}>
          <Button title={strings.toAccountant} isDisabled={isBusy || workTrips.length === 0} onPress={() => void run(() => setReportMailed(workTrips, reportProfile, monthKey, totals))} />
        </View>
      </View>
      <ReportPreview
        html={previewHtml}
        isBusy={isBusy}
        onClose={() => setPreviewHtml(null)}
        onShare={() => void run(() => setReportShared(workTrips, reportProfile, monthKey, totals))}
        onMail={() => void run(() => setReportMailed(workTrips, reportProfile, monthKey, totals))}
      />
    </View>
  );
};

const reportStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 22, gap: 16, paddingBottom: 24 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { fontFamily: FONTS.regular, fontSize: 32, color: COLORS.ink, paddingHorizontal: 6 },
  title: { flex: 1, textAlign: 'center', fontFamily: FONTS.medium, fontSize: 18, color: COLORS.ink },
  cards: { flexDirection: 'row', gap: 10 },
  card: { flex: 1, borderWidth: 1, borderColor: COLORS.line, borderRadius: 16, padding: 14, backgroundColor: COLORS.card, gap: 2 },
  cardNumber: { fontFamily: FONTS.number, fontSize: 32, lineHeight: 40, letterSpacing: -1, color: COLORS.ink },
  small: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  note: { borderRadius: 14, backgroundColor: COLORS.warnSoft, padding: 14 },
  sample: { borderRadius: 14, backgroundColor: COLORS.greenSoft, padding: 14, gap: 8 },
  sampleText: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 20, color: COLORS.greenInk },
  sampleLink: { fontFamily: FONTS.semibold, fontSize: 14, color: COLORS.greenInk },
  noteText: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 20, color: COLORS.warnInk },
  row: { paddingVertical: 12, borderTopWidth: 1, borderTopColor: COLORS.softLine, gap: 2 },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  rowTitle: { fontFamily: FONTS.medium, fontSize: 15, color: COLORS.ink },
  footer: { flexDirection: 'row', gap: 8, paddingHorizontal: 22, paddingVertical: 12 },
  footerCell: { flex: 1 },
});
