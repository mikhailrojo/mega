import { StyleSheet, Text, View } from 'react-native';
import type { PriceZone } from '../api/snapshot';
import { COLORS, FONTS } from '../constants/theme';
import { formatCents } from '../format/format';

const COLUMN_MAX_HEIGHT = 84;
const HOME_ZONE: PriceZone = 'EE';
const COMPARISON_ZONE: PriceZone = 'FI';

type NeighbourColumnsProps = {
  averages: Partial<Record<PriceZone, number>>;
};

const getZoneColor = (zone: string): string => {
  if (zone === HOME_ZONE) {
    return COLORS.home;
  }
  if (zone === COMPARISON_ZONE) {
    return COLORS.neighbour;
  }
  return COLORS.otherZone;
};

export const NeighbourColumns = ({ averages }: NeighbourColumnsProps) => {
  const zones = Object.entries(averages)
    .flatMap(([zone, price]) => (price === undefined ? [] : [{ zone, price }]))
    .sort((first, second) => second.price - first.price);
  const maxPrice = Math.max(1, ...zones.map((entry) => entry.price));
  return (
    <View>
      <View style={styles.plot}>
        {zones.map(({ zone, price }) => {
          const isHighlighted = zone === HOME_ZONE || zone === COMPARISON_ZONE;
          return (
            <View key={zone} style={styles.column}>
              <Text style={[styles.value, isHighlighted && styles.highlighted]}>{formatCents(price)}</Text>
              <View
                style={[
                  styles.bar,
                  { height: Math.max(2, Math.round((price / maxPrice) * COLUMN_MAX_HEIGHT)), backgroundColor: getZoneColor(zone) },
                ]}
              />
            </View>
          );
        })}
      </View>
      <View style={styles.labels}>
        {zones.map(({ zone }) => (
          <Text key={zone} style={[styles.label, (zone === HOME_ZONE || zone === COMPARISON_ZONE) && styles.highlighted]}>
            {zone}
          </Text>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  plot: {
    height: 112,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.hairline,
  },
  column: { width: 38, alignItems: 'center', gap: 5 },
  value: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.ink },
  bar: { width: 22, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  label: { width: 38, textAlign: 'center', fontFamily: FONTS.body, fontSize: 12, color: COLORS.muted },
  highlighted: { fontFamily: FONTS.bodySemiBold, color: COLORS.ink },
});
