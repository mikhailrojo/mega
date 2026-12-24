import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Rect } from 'react-native-svg';
import { getRingSegments } from '../charts/ring';
import { COLORS, FONTS } from '../constants/theme';
import { useStrings } from '../settings/SettingsProvider';
import { Flag } from './Flag';

const RING_RADIUS = 50;
const RING_GAP = 3;
const SOCKET_SIZE = 104;

type SocketChartProps = {
  ownPercent: number;
  ownRenewablePercent: number;
  importPercent: number;
  importCountry: string | undefined;
};

export const SocketChart = ({ ownPercent, ownRenewablePercent, importPercent, importCountry }: SocketChartProps) => {
  const strings = useStrings();
  const segments = getRingSegments(
    [
      { key: 'own', color: COLORS.ownOther, percent: ownPercent },
      { key: 'renewable', color: COLORS.renewable, percent: ownRenewablePercent },
      { key: 'import', color: COLORS.neighbour, percent: importPercent },
    ],
    RING_RADIUS,
    RING_GAP,
  );
  const rows = [
    { key: 'own', color: COLORS.ownOther, country: 'EE', label: strings.own, percent: ownPercent },
    { key: 'renewable', color: COLORS.renewable, country: 'EE', label: strings.renewable, percent: ownRenewablePercent },
    { key: 'import', color: COLORS.neighbour, country: importCountry, label: strings.importLabel, percent: importPercent },
  ];
  return (
    <View style={styles.container}>
      <View style={styles.plate}>
        <Svg
          width={SOCKET_SIZE}
          height={SOCKET_SIZE}
          viewBox="0 0 120 120"
          accessibilityLabel={`${strings.own} ${ownPercent}%, ${strings.renewable} ${ownRenewablePercent}%, ${strings.importLabel} ${importPercent}%`}
        >
          <G rotation={-90} origin="60, 60">
            {segments.map((segment) => (
              <Circle
                key={segment.key}
                cx={60}
                cy={60}
                r={RING_RADIUS}
                fill="none"
                stroke={segment.color}
                strokeWidth={14}
                strokeDasharray={segment.dashArray}
                strokeDashoffset={segment.dashOffset}
              />
            ))}
          </G>
          <Circle cx={60} cy={60} r={40} fill={COLORS.track} stroke="#DDDAD3" strokeWidth={1.5} />
          <Rect x={52} y={22} width={16} height={6} rx={2} fill="#B9B6AE" />
          <Rect x={52} y={92} width={16} height={6} rx={2} fill="#B9B6AE" />
          <Circle cx={44} cy={60} r={6.5} fill="#3A3936" />
          <Circle cx={76} cy={60} r={6.5} fill="#3A3936" />
        </Svg>
      </View>
      <View style={styles.legend}>
        <Text style={styles.title}>{strings.socketTitle}</Text>
        {rows.map((row) => (
          <View key={row.key} style={styles.row}>
            <View style={[styles.swatch, { backgroundColor: row.color }]} />
            {row.country !== undefined && <Flag country={row.country} />}
            <Text style={styles.rowLabel}>{row.label}</Text>
            <Text style={[styles.rowValue, row.key === 'import' && styles.importValue]}>{`${row.percent}%`}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  plate: {
    width: 120,
    height: 120,
    borderRadius: 30,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legend: { flex: 1, gap: 10 },
  title: { fontFamily: FONTS.bodySemiBold, fontSize: 13, color: COLORS.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  swatch: { width: 10, height: 10, borderRadius: 3 },
  rowLabel: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.ink },
  rowValue: { marginLeft: 'auto', fontFamily: FONTS.bodySemiBold, fontSize: 13, color: COLORS.ink },
  importValue: { color: COLORS.neighbour },
});
