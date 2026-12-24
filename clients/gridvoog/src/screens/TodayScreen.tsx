import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSnapshot } from '../hooks/use-snapshot';
import { Card } from '../components/Card';
import { HourlyChart } from '../components/HourlyChart';
import { NeighbourColumns } from '../components/NeighbourColumns';
import { ScreenState } from '../components/ScreenState';
import { SectionTitle } from '../components/SectionTitle';
import { useStrings } from '../settings/SettingsProvider';
import { HeaderControls } from '../components/HeaderControls';
import { COLORS, FONTS, SPACING } from '../constants/theme';
import { formatCents, formatSignedPercent, getWidthPercent } from '../format/format';

const MAX_GAP_FALLBACK_INDEX = 0;

export const TodayScreen = () => {
  const strings = useStrings();
  const { data: snapshot, isError, refetch } = useSnapshot();
  if (!snapshot) {
    return <ScreenState isError={isError} onRetry={() => void refetch()} />;
  }
  const { prices } = snapshot;
  const homeAverage = prices.averages.EE ?? 0;
  const neighbourAverage = prices.averages.FI ?? 0;
  const maxAverage = Math.max(homeAverage, neighbourAverage, 1);
  const comparisonPercent = prices.comparison?.percent ?? 0;
  const maxGapIndex = prices.maxGap ? Math.max(MAX_GAP_FALLBACK_INDEX, prices.hours.indexOf(prices.maxGap.hour)) : MAX_GAP_FALLBACK_INDEX;
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <HeaderControls />

        <Card>
          <View style={styles.heroRow}>
            <Text style={styles.heroNumber} accessibilityRole="header">
              {formatSignedPercent(comparisonPercent)}
            </Text>
            <Text style={styles.heroCaption}>
              {comparisonPercent >= 0 ? strings.comparisonMore : strings.comparisonLess}
            </Text>
          </View>
          {[
            { zone: 'EE', value: homeAverage, color: COLORS.home },
            { zone: 'FI', value: neighbourAverage, color: COLORS.neighbour },
          ].map((row) => (
            <View key={row.zone} style={styles.compareRow}>
              <Text style={styles.compareZone}>{row.zone}</Text>
              <View style={styles.compareTrack}>
                <View style={[styles.compareBar, { width: getWidthPercent(row.value, maxAverage), backgroundColor: row.color }]} />
              </View>
              <Text style={styles.compareValue}>{formatCents(row.value)}</Text>
            </View>
          ))}
          <Text style={styles.caption}>{`${strings.centsPerKwhDaily} · ${prices.date.slice(8, 10)}.${prices.date.slice(5, 7)}`}</Text>
        </Card>

        <Card>
          <SectionTitle>{strings.neighbours}</SectionTitle>
          <NeighbourColumns averages={prices.averages} />
        </Card>

        <Card>
          <HourlyChart
            home={prices.hourly.EE ?? []}
            neighbour={prices.hourly.FI ?? []}
            hours={prices.hours}
            initialHourIndex={maxGapIndex}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.ground },
  content: { padding: SPACING.screen, gap: SPACING.gap },
  heroRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  heroNumber: { fontFamily: FONTS.display, fontSize: 60, letterSpacing: -2, color: COLORS.home, lineHeight: 64 },
  heroCaption: { fontFamily: FONTS.body, fontSize: 14, lineHeight: 18, color: COLORS.muted, textAlign: 'right' },
  compareRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  compareZone: { width: 26, fontFamily: FONTS.bodySemiBold, fontSize: 13, color: COLORS.ink },
  compareTrack: { flex: 1, height: 18 },
  compareBar: { height: 18, borderRadius: 4 },
  compareValue: { width: 44, textAlign: 'right', fontFamily: FONTS.bodySemiBold, fontSize: 14, color: COLORS.ink },
  caption: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.muted },
});
