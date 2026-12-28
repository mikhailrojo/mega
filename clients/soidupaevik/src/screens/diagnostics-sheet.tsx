import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';

import { getIsCarConnected } from '../../modules/car-connection';
import { getCarConnectionLog } from '../car/car-diagnostics';
import { SheetModal } from '../components/sheet-modal';
import { Button, Title } from '../components/ui';
import { getEventLog, type LoggedEvent } from '../diagnostics/event-log';
import { getLastLocation, getPointsToday } from '../diagnostics/location-stats';
import { getDateText, getKmText, getTimeText } from '../format';
import { useStrings } from '../i18n/strings-context';
import { getIsNotificationGranted } from '../notifications/notifications';
import { COLORS, FONTS } from '../theme';
import { getAccessLevel, getIsTracking } from '../tracking/tracking';
import { getAutoTripState, getManualTripState } from '../trips/trip-service';

const POLL_INTERVAL_MS = 2000;

type DiagnosticsRow = {
  label: string;
  value: string;
};

type DiagnosticsSnapshot = {
  rows: DiagnosticsRow[];
  log: LoggedEvent[];
};

const getStampText = (timestamp: number | null, noneText: string): string => (timestamp === null ? noneText : `${getDateText(timestamp)} ${getTimeText(timestamp)}`);

const getLogText = (log: LoggedEvent[]): string => log.map((event) => `${getDateText(event.at)} ${getTimeText(event.at)}  ${event.message}`).join('\n');

export const DiagnosticsSheet = ({ isVisible, onClose }: { isVisible: boolean; onClose: () => void }) => (isVisible ? <DiagnosticsContent onClose={onClose} /> : null);

const DiagnosticsContent = ({ onClose }: { onClose: () => void }) => {
  const strings = useStrings();
  const labels = strings.diagnosticsLabels;
  const [snapshot, setSnapshot] = useState<DiagnosticsSnapshot>({ rows: [], log: [] });

  useEffect(() => {
    const load = async () => {
      const now = Date.now();
      const lastLocation = await getLastLocation();
      const autoState = await getAutoTripState();
      const manualState = await getManualTripState();
      const carLog = await getCarConnectionLog();
      const rows: DiagnosticsRow[] = [
        { label: labels.location, value: await getAccessLevel() },
        { label: labels.updates, value: (await getIsTracking()) ? labels.yes : labels.no },
        {
          label: labels.lastPoint,
          value: lastLocation === null ? labels.none : `${getTimeText(lastLocation.at)} · ${Math.round(lastLocation.speedKmh)} km/h · ±${lastLocation.accuracyMeters} m`,
        },
        { label: labels.pointsToday, value: String(await getPointsToday(now)) },
        {
          label: labels.autoTrip,
          value: autoState === null ? labels.no : `${getTimeText(autoState.startedAt)} · ${getKmText(autoState.distanceKm)} km · ${getTimeText(autoState.lastMovingAt)}`,
        },
        { label: labels.manualTrip, value: manualState === null ? labels.no : `${getTimeText(manualState.startedAt)} · ${getKmText(manualState.distanceKm)} km${manualState.isCarTrip === true ? ' · CarPlay' : ''}` },
        { label: labels.carNow, value: getIsCarConnected() ? labels.yes : labels.no },
        { label: labels.carLog, value: `${getStampText(carLog.connectedAt, labels.none)} / ${getStampText(carLog.disconnectedAt, labels.none)}` },
        { label: labels.notifications, value: (await getIsNotificationGranted()) ? labels.yes : labels.no },
      ];
      setSnapshot({ rows, log: await getEventLog() });
    };
    void load();
    const timer = setInterval(() => void load(), POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [labels]);

  const copy = () => {
    const rowsText = snapshot.rows.map((row) => `${row.label}: ${row.value}`).join('\n');
    void Share.share({ message: `${rowsText}\n\n${getLogText(snapshot.log)}` });
  };

  return (
    <SheetModal onClose={onClose}>
      <ScrollView contentContainerStyle={diagnosticsStyles.content}>
        <Pressable accessibilityRole="button" onPress={onClose} hitSlop={12}>
          <Text style={diagnosticsStyles.link}>{strings.close}</Text>
        </Pressable>
        <Title>{strings.diagnosticsTitle}</Title>
        <View>
          {snapshot.rows.map((row) => (
            <View key={row.label} style={diagnosticsStyles.row}>
              <Text style={diagnosticsStyles.label}>{row.label}</Text>
              <Text selectable style={diagnosticsStyles.value}>{row.value}</Text>
            </View>
          ))}
        </View>
        <Text style={diagnosticsStyles.label}>{labels.log}</Text>
        {[...snapshot.log].reverse().map((event) => (
          <Text key={`${event.at}-${event.message}`} selectable style={diagnosticsStyles.logLine}>
            {`${getTimeText(event.at)}  ${event.message}`}
          </Text>
        ))}
      </ScrollView>
      <View style={diagnosticsStyles.footer}>
        <Button title={strings.diagnosticsCopy} variant="outline" onPress={copy} />
      </View>
    </SheetModal>
  );
};

const diagnosticsStyles = StyleSheet.create({
  content: { padding: 22, gap: 14 },
  link: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.muted },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 8, borderTopWidth: 1, borderTopColor: COLORS.softLine },
  label: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  value: { flexShrink: 1, fontFamily: FONTS.medium, fontSize: 13, color: COLORS.ink, textAlign: 'right' },
  logLine: { fontFamily: FONTS.regular, fontSize: 12, lineHeight: 17, color: COLORS.ink },
  footer: { paddingHorizontal: 22, paddingVertical: 16 },
});
