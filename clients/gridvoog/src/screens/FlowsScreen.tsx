import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSnapshot } from '../hooks/use-snapshot';
import { BalanceSankey } from '../components/BalanceSankey';
import { Card } from '../components/Card';
import { ScreenState } from '../components/ScreenState';
import { SocketChart } from '../components/SocketChart';
import { useStrings } from '../settings/SettingsProvider';
import { COLORS, FONTS, SPACING } from '../constants/theme';
import { formatClock } from '../format/format';

export const FlowsScreen = () => {
  const strings = useStrings();
  const { data: snapshot, isError, refetch } = useSnapshot();
  if (!snapshot) {
    return <ScreenState isError={isError} onRetry={() => void refetch()} />;
  }
  const mainImport = snapshot.flows.borders
    .filter((border) => border.direction === 'import')
    .sort((first, second) => second.mw - first.mw)
    .at(0);
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title} accessibilityRole="header">
            {strings.flowsTitle}
          </Text>
          <View style={styles.live}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>{`${strings.now} · ${formatClock(snapshot.flows.timestamp)}`}</Text>
          </View>
        </View>
        <Card>
          <BalanceSankey inflows={snapshot.balance.inflows} outflows={snapshot.balance.outflows} />
        </Card>
        <Card>
          <SocketChart
            ownPercent={snapshot.socket.ownPercent}
            ownRenewablePercent={snapshot.socket.ownRenewablePercent}
            importPercent={snapshot.socket.importPercent}
            importCountry={mainImport?.country}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.ground },
  content: { padding: SPACING.screen, gap: SPACING.gap },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4 },
  title: { fontFamily: FONTS.displayBold, fontSize: 20, color: COLORS.ink },
  live: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.renewable },
  liveText: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.muted },
});
