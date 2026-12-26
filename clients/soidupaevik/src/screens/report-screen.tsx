import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Muted } from '../components/ui';
import { getDateText, getEuroText, getGroupedNumber, getKmText, getMonthName } from '../format';
import { setReportMailed, setReportShared } from '../report/share-report';
import type { Profile } from '../storage/profile';
import { STRINGS } from '../strings';
import { COLORS, FONTS } from '../theme';
import { getIsInMonth, getMonthKey, getMonthSummary, getShiftedMonth } from '../trips/month';
import type { Trip } from '../trips/trip';

type ReportScreenProps = {
  trips: Trip[];
  profile: Profile;
  onOpenTrip: (trip: Trip) => void;
};

export const ReportScreen = ({ trips, profile, onOpenTrip }: ReportScreenProps) => {
  const insets = useSafeAreaInsets();
  const [monthKey, setMonthKey] = useState(() => getMonthKey(Date.now()));
  const [isBusy, setIsBusy] = useState(false);
  const summary = getMonthSummary(trips, monthKey, profile.ratePerKm);
  const workTrips = trips.filter((trip) => trip.kind === 'work' && getIsInMonth(trip, monthKey));
  const totals = { workKm: summary.workKm, compensationEur: summary.compensationEur };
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
          <Pressable accessibilityRole="button" accessibilityLabel="Предыдущий месяц" onPress={() => setMonthKey(getShiftedMonth(monthKey, -1))} hitSlop={12}>
            <Text style={reportStyles.arrow}>‹</Text>
          </Pressable>
          <Text style={reportStyles.title}>{`${STRINGS.report} · ${getMonthName(monthKey.month)} ${monthKey.year}`}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Следующий месяц" onPress={() => setMonthKey(getShiftedMonth(monthKey, 1))} hitSlop={12}>
            <Text style={reportStyles.arrow}>›</Text>
          </Pressable>
        </View>
        <View style={reportStyles.cards}>
          <View style={reportStyles.card}>
            <Text style={reportStyles.cardNumber}>{getKmText(summary.workKm)}</Text>
            <Text style={reportStyles.small}>{STRINGS.kmWork}</Text>
          </View>
          <View style={reportStyles.card}>
            <Text style={reportStyles.cardNumber}>{`${getEuroText(Math.round(summary.compensationEur * 100) / 100)} €`}</Text>
            <Text style={reportStyles.small}>{STRINGS.toPay}</Text>
          </View>
        </View>
        <Text style={reportStyles.small}>{`Водитель: ${profile.driverName || '-'} · ${profile.carModel} ${profile.carPlate} · ${getEuroText(profile.ratePerKm)} €/км`}</Text>
        {workTrips.length === 0 ? <Muted>{STRINGS.noWorkTrips}</Muted> : null}
        {workTrips.map((trip) => (
          <Pressable key={trip.id} accessibilityRole="button" onPress={() => onOpenTrip(trip)} style={reportStyles.row}>
            <View style={reportStyles.rowTop}>
              <Text style={reportStyles.rowTitle}>{`${getDateText(trip.startedAt)} · ${trip.purpose || STRINGS.work}`}</Text>
              <Text style={reportStyles.rowTitle}>{`${getKmText(trip.distanceKm)} км`}</Text>
            </View>
            <Text style={reportStyles.small} numberOfLines={1}>
              {`${trip.startLabel || '…'} → ${trip.endLabel || '…'} · одометр ${getGroupedNumber(trip.odometerStart)} → ${getGroupedNumber(trip.odometerEnd)}`}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={reportStyles.footer}>
        <View style={reportStyles.footerCell}>
          <Button title={STRINGS.sendPdf} variant="outline" isDisabled={isBusy || workTrips.length === 0} onPress={() => void run(() => setReportShared(workTrips, profile, monthKey, totals))} />
        </View>
        <View style={reportStyles.footerCell}>
          <Button title={STRINGS.sendAccountant} isDisabled={isBusy || workTrips.length === 0} onPress={() => void run(() => setReportMailed(workTrips, profile, monthKey, totals))} />
        </View>
      </View>
    </View>
  );
};

const reportStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 22, gap: 16, paddingBottom: 24 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { fontFamily: FONTS.regular, fontSize: 32, color: COLORS.ink, paddingHorizontal: 6 },
  title: { fontFamily: FONTS.medium, fontSize: 20, color: COLORS.ink },
  cards: { flexDirection: 'row', gap: 10 },
  card: { flex: 1, borderWidth: 1, borderColor: COLORS.line, borderRadius: 16, padding: 14, backgroundColor: COLORS.card },
  cardNumber: { fontFamily: FONTS.serif, fontSize: 36, color: COLORS.ink },
  small: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  row: { paddingVertical: 12, borderTopWidth: 1, borderTopColor: COLORS.softLine, gap: 2 },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  rowTitle: { fontFamily: FONTS.medium, fontSize: 15, color: COLORS.ink },
  footer: { flexDirection: 'row', gap: 8, paddingHorizontal: 22, paddingVertical: 12 },
  footerCell: { flex: 1 },
});
