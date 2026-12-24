import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import type { BalanceEntry } from '../api/snapshot';
import { getSankeyLayout } from '../charts/sankey';
import type { SankeyNode } from '../charts/sankey';
import { COLORS, FONTS } from '../constants/theme';
import { STRINGS } from '../constants/strings';
import { Flag } from './Flag';
import { useContentWidth } from '../hooks/use-content-width';

const PLOT_HEIGHT = 280;
const LABEL_COLUMN_WIDTH = 82;
const LABEL_HEIGHT = 38;
const BAR_WIDTH = 10;
const STACK_GAP = 16;
const RIBBON_OPACITY = 0.28;

const KEY_OWN_PRODUCTION = 'ownProduction';
const KEY_DEMAND = 'demand';
const KEY_IMPORT = 'import';

type BalanceSankeyProps = {
  inflows: BalanceEntry[];
  outflows: BalanceEntry[];
};

type FlowStyle = {
  label: string;
  color: string;
  textColor: string;
};

const getFlowStyle = (entry: BalanceEntry): FlowStyle => {
  if (entry.key === KEY_OWN_PRODUCTION) {
    return { label: STRINGS.own, color: COLORS.ownOther, textColor: COLORS.ink };
  }
  if (entry.key === KEY_DEMAND) {
    return { label: STRINGS.demand, color: COLORS.home, textColor: COLORS.home };
  }
  if (entry.key === KEY_IMPORT) {
    return { label: STRINGS.importLabel, color: COLORS.neighbour, textColor: COLORS.neighbour };
  }
  return { label: STRINGS.exportLabel, color: COLORS.exportFlow, textColor: COLORS.ink };
};

const getFlowKey = (entry: BalanceEntry): string => `${entry.key}-${entry.country}`;

const NodeLabels = ({ nodes, entries, align }: { nodes: SankeyNode[]; entries: BalanceEntry[]; align: 'left' | 'right' }) => (
  <View style={styles.labelColumn}>
    {nodes.map((node, index) => {
      const entry = entries.at(index);
      if (!entry) {
        return null;
      }
      const flowStyle = getFlowStyle(entry);
      return (
        <View
          key={node.key}
          style={[
            styles.label,
            align === 'left' ? styles.labelLeft : styles.labelRight,
            { top: Math.max(0, Math.round((node.top + node.bottom) / 2 - LABEL_HEIGHT / 2)) },
          ]}
        >
          <View style={styles.labelName}>
            <Flag country={entry.country} />
            <Text style={styles.labelText}>{flowStyle.label}</Text>
          </View>
          <Text style={[styles.labelValue, { color: flowStyle.textColor }]}>{entry.mw}</Text>
        </View>
      );
    })}
  </View>
);

export const BalanceSankey = ({ inflows, outflows }: BalanceSankeyProps) => {
  const plotWidth = useContentWidth() - 2 * LABEL_COLUMN_WIDTH;
  const toFlow = (entry: BalanceEntry) => ({ key: getFlowKey(entry), mw: entry.mw, color: getFlowStyle(entry).color });
  const layout = getSankeyLayout(inflows.map(toFlow), outflows.map(toFlow), COLORS.ink, {
    width: plotWidth,
    height: PLOT_HEIGHT,
    barWidth: BAR_WIDTH,
    stackGap: STACK_GAP,
  });
  const importedMw = inflows.filter((entry) => entry.key === KEY_IMPORT).reduce((total, entry) => total + entry.mw, 0);
  const exportedMw = outflows.filter((entry) => entry.key !== KEY_DEMAND).reduce((total, entry) => total + entry.mw, 0);
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.headerText}>{STRINGS.cameIn}</Text>
        <Text style={styles.headerCenter}>{STRINGS.estonia}</Text>
        <Text style={[styles.headerText, styles.headerRight]}>{STRINGS.wentOut}</Text>
      </View>
      <View style={styles.body}>
        <NodeLabels nodes={layout.inflowNodes} entries={inflows} align="left" />
        <View style={styles.plot}>
          {plotWidth > 0 && (
            <Svg width={plotWidth} height={PLOT_HEIGHT}>
              {layout.ribbons.map((ribbon) => (
                <Path key={ribbon.key} d={ribbon.path} fill={ribbon.color} fillOpacity={RIBBON_OPACITY} />
              ))}
              {layout.bars.map((bar) => (
                <Rect key={bar.key} x={bar.x} y={bar.y} width={BAR_WIDTH} height={bar.height} rx={3} fill={bar.color} />
              ))}
            </Svg>
          )}
        </View>
        <NodeLabels nodes={layout.outflowNodes} entries={outflows} align="right" />
      </View>
      {importedMw > 0 && exportedMw > 0 && (
        <View style={styles.formula}>
          <Text style={styles.formulaText}>
            <Text style={styles.formulaImport}>{importedMw}</Text> {STRINGS.imported}  −  <Text style={styles.formulaBold}>{exportedMw}</Text>{' '}
            {STRINGS.further}  =  <Text style={styles.formulaImport}>{Math.max(0, importedMw - exportedMw)}</Text> {STRINGS.remains}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 12 },
  headerRow: { flexDirection: 'row' },
  headerText: { width: LABEL_COLUMN_WIDTH, fontFamily: FONTS.body, fontSize: 12, color: COLORS.muted },
  headerCenter: { flex: 1, textAlign: 'center', fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.ink },
  headerRight: { textAlign: 'right' },
  body: { flexDirection: 'row', height: PLOT_HEIGHT },
  plot: { flex: 1 },
  labelColumn: { width: LABEL_COLUMN_WIDTH, position: 'relative' },
  label: { position: 'absolute', gap: 2 },
  labelLeft: { left: 0, alignItems: 'flex-start' },
  labelRight: { right: 0, alignItems: 'flex-end' },
  labelName: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  labelText: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.muted },
  labelValue: { fontFamily: FONTS.display, fontSize: 20 },
  formula: { padding: 10, borderRadius: 14, backgroundColor: COLORS.surface, alignItems: 'center' },
  formulaText: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.ink },
  formulaImport: { fontFamily: FONTS.bodySemiBold, color: COLORS.neighbour },
  formulaBold: { fontFamily: FONTS.bodySemiBold },
});
