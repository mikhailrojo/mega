import { StyleSheet, Text, View } from 'react-native';
import Svg, { ClipPath, Defs, G, Line, Polygon, Rect } from 'react-native-svg';
import { COLORS, FONTS } from '../constants/theme';

import type { VoogridWidgetProps } from '../widgets/widget-props';

type FightCardSize = 'small' | 'medium';

type FightCardProps = {
  size: FightCardSize;
  widget: VoogridWidgetProps;
};

const TILE_SIZE = 158;
const MEDIUM_WIDTH = 338;
const STRIPE_HEIGHT = TILE_SIZE / 3;
const CROSS_X = 79;
const CROSS_Y = 60;
const BAR_SIZE = 20;
const BADGE_SIZE = 46;
const LIST_BAR_WIDTH = 74;

const FLAG_COLORS = {
  estoniaBlue: '#0072CE',
  black: '#000000',
  white: '#FFFFFF',
  finlandBlue: '#002F6C',
};

const ROLE_COLORS = {
  home: FLAG_COLORS.estoniaBlue,
  neighbour: FLAG_COLORS.finlandBlue,
  other: '#B9B6AE',
};

const DuelTile = ({ widget }: { widget: VoogridWidgetProps }) => (
  <View style={styles.tile}>
    <Svg width={TILE_SIZE} height={TILE_SIZE} style={StyleSheet.absoluteFill} accessibilityElementsHidden>
      <Defs>
        <ClipPath id="estonia-tile">
          <Polygon points={`0,0 ${TILE_SIZE},0 0,${TILE_SIZE}`} />
        </ClipPath>
      </Defs>
      <Rect width={TILE_SIZE} height={TILE_SIZE} fill={FLAG_COLORS.white} />
      <Rect x={CROSS_X - BAR_SIZE / 2} width={BAR_SIZE} height={TILE_SIZE} fill={FLAG_COLORS.finlandBlue} />
      <Rect y={CROSS_Y - BAR_SIZE / 2} width={TILE_SIZE} height={BAR_SIZE} fill={FLAG_COLORS.finlandBlue} />
      <Line x1={TILE_SIZE} y1={0} x2={0} y2={TILE_SIZE} stroke="#000000" strokeOpacity={0.1} strokeWidth={18} />
      <Line x1={TILE_SIZE} y1={0} x2={0} y2={TILE_SIZE} stroke="#000000" strokeOpacity={0.14} strokeWidth={8} />
      <G clipPath="url(#estonia-tile)">
        <Rect width={TILE_SIZE} height={STRIPE_HEIGHT} fill={FLAG_COLORS.estoniaBlue} />
        <Rect y={STRIPE_HEIGHT} width={TILE_SIZE} height={STRIPE_HEIGHT} fill={FLAG_COLORS.black} />
        <Rect y={STRIPE_HEIGHT * 2} width={TILE_SIZE} height={STRIPE_HEIGHT} fill={FLAG_COLORS.white} />
      </G>
    </Svg>
    <View style={[styles.corner, styles.topLeft]}>
      <Text style={styles.homeLabel}>EE</Text>
      <Text style={styles.homeNumber}>{widget.homeCents}</Text>
    </View>
    <View style={[styles.corner, styles.bottomRight]}>
      <Text style={styles.neighbourNumber}>{widget.neighbourCents}</Text>
      <Text style={styles.neighbourLabel}>FI</Text>
    </View>
    <View style={styles.badge}>
      <Text style={styles.badgeVersus}>VS</Text>
      <Text style={styles.badgeRatio}>{widget.ratioLabel}</Text>
    </View>
  </View>
);

export const FightCard = ({ size, widget }: FightCardProps) =>
  size === 'small' ? (
    <View style={styles.card}>
      <DuelTile widget={widget} />
    </View>
  ) : (
    <View style={[styles.card, styles.medium]}>
      <DuelTile widget={widget} />
      <View style={styles.list}>
        <Text style={styles.listTitle}>{widget.listTitle}</Text>
        {widget.zones.map((zone) => (
          <View key={zone.code} style={styles.listRow}>
            <Text style={styles.listCode}>{zone.code}</Text>
            <View style={styles.listTrack}>
              <View style={[styles.listBar, { width: Math.max(6, zone.share * LIST_BAR_WIDTH), backgroundColor: ROLE_COLORS[zone.role] }]} />
            </View>
            <Text style={styles.listPrice}>{zone.cents}</Text>
          </View>
        ))}
      </View>
    </View>
  );

const styles = StyleSheet.create({
  card: { borderRadius: 24, overflow: 'hidden', backgroundColor: FLAG_COLORS.white },
  medium: { width: MEDIUM_WIDTH, height: TILE_SIZE, flexDirection: 'row' },
  tile: { width: TILE_SIZE, height: TILE_SIZE },
  corner: { position: 'absolute' },
  topLeft: { left: 12, top: 10, alignItems: 'flex-start' },
  bottomRight: { right: 12, bottom: 10, alignItems: 'flex-end' },
  homeLabel: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: FLAG_COLORS.white },
  homeNumber: { fontFamily: FONTS.displayBold, fontSize: 26, color: FLAG_COLORS.white, letterSpacing: -1 },
  neighbourLabel: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: FLAG_COLORS.finlandBlue },
  neighbourNumber: { fontFamily: FONTS.displayBold, fontSize: 26, color: FLAG_COLORS.finlandBlue, letterSpacing: -1 },
  badge: {
    position: 'absolute',
    left: TILE_SIZE / 2 - BADGE_SIZE / 2,
    top: TILE_SIZE / 2 - BADGE_SIZE / 2,
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: BADGE_SIZE / 2,
    backgroundColor: '#0B0D12',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOpacity: 0.35,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  badgeVersus: { fontFamily: FONTS.displayBold, fontSize: 11, color: '#FFFFFF' },
  badgeRatio: { fontFamily: FONTS.displayBold, fontSize: 12, color: '#5AA9FF' },
  list: { flex: 1, paddingHorizontal: 14, paddingVertical: 12, gap: 8 },
  listTitle: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.muted },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  listCode: { width: 24, fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.ink },
  listTrack: { width: LIST_BAR_WIDTH, height: 8, borderRadius: 4, backgroundColor: COLORS.track },
  listBar: { height: 8, borderRadius: 4 },
  listPrice: { marginLeft: 'auto', fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.ink },
});
