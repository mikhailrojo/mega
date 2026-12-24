import { StyleSheet, Text, View } from 'react-native';
import type { ForecastNight } from '../api/forecast';
import { COLORS, FONTS } from '../constants/theme';
import { PERCENT } from '../constants/forecast';
import { formatChance, formatWeekday } from '../forecast/format';
import { getChanceLevel, type ChanceLevel } from '../forecast/verdict';

type WeekRowProps = {
  nights: ForecastNight[];
  showWeekdays?: boolean;
  dotArea?: number;
};

const MIN_DOT_SIZE = 6;
const DOT_GROWTH = 16;
const DEFAULT_DOT_AREA = 22;

const DOT_COLORS: Record<ChanceLevel, string> = {
  likely: COLORS.likelyDot,
  maybe: COLORS.maybeDot,
  quiet: COLORS.quietDot,
};

const getDotSize = (chance: number): number => Math.round(MIN_DOT_SIZE + (chance / PERCENT) * DOT_GROWTH);

export const WeekRow = ({ nights, showWeekdays = true, dotArea = DEFAULT_DOT_AREA }: WeekRowProps) => (
  <View style={styles.row}>
    {nights.map((night, index) => {
      const level = getChanceLevel(night.chance);
      const dotSize = getDotSize(night.chance);
      const weekday = formatWeekday(night.date, 'short');
      return (
        <View key={night.date} style={styles.column} accessible accessibilityLabel={`${weekday} ${night.chance}%`}>
          <View style={[styles.dotArea, { height: dotArea }]}>
            <View style={{ width: dotSize, height: dotSize, borderRadius: dotSize / 2, backgroundColor: DOT_COLORS[level] }} />
          </View>
          <Text style={[styles.percent, level !== 'quiet' && styles.percentStrong]}>
            {formatChance(night.chance, night.confidence === 'outlook')}
          </Text>
          {showWeekdays && <Text style={[styles.weekday, index === 0 && styles.weekdayToday]}>{weekday}</Text>}
        </View>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  column: { width: 44, alignItems: 'center', gap: 8 },
  dotArea: { justifyContent: 'center', alignItems: 'center' },
  percent: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.faint },
  percentStrong: { fontFamily: FONTS.bodyMedium, color: COLORS.ink },
  weekday: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.faint },
  weekdayToday: { color: COLORS.ink },
});
