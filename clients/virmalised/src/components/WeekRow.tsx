import { StyleSheet, Text, View } from 'react-native';
import type { ForecastNight } from '../api/forecast';
import { COLORS, FONTS } from '../constants/theme';
import { formatChance, formatWeekday } from '../forecast/format';
import { getChanceLevel, getPeakIndex } from '../forecast/verdict';
import { getDotColor, getDotSize } from '../forecast/dots';
import { useI18n } from '../i18n/i18n-context';

type WeekRowProps = {
  nights: ForecastNight[];
  showWeekdays?: boolean;
  dotArea?: number;
};

const DEFAULT_DOT_AREA = 26;
const RING_GAP = 4;
const RING_WIDTH = 1;

export const WeekRow = ({ nights, showWeekdays = true, dotArea = DEFAULT_DOT_AREA }: WeekRowProps) => {
  const { locale } = useI18n();
  const peakIndex = getPeakIndex(nights);
  return (
    <View style={styles.row}>
      {nights.map((night, index) => {
        const level = getChanceLevel(night.chance);
        const dotSize = getDotSize(night.chance);
        const weekday = formatWeekday(night.date, 'short', locale);
        const isRinged = peakIndex !== null && peakIndex !== 0 && index === peakIndex;
        const ringSize = dotSize + 2 * (RING_GAP + RING_WIDTH);
        return (
          <View key={night.date} style={styles.column} accessible accessibilityLabel={`${weekday} ${night.chance}%`}>
            <View style={[styles.dotArea, { height: dotArea }]}>
              {isRinged && <View style={[styles.ring, { width: ringSize, height: ringSize, borderRadius: ringSize / 2 }]} />}
              <View style={{ width: dotSize, height: dotSize, borderRadius: dotSize / 2, backgroundColor: getDotColor(night.chance) }} />
            </View>
            <Text style={[styles.percent, level !== 'quiet' && styles.percentStrong, isRinged && styles.emphasis]}>
              {formatChance(night.chance, night.confidence === 'outlook')}
            </Text>
            {showWeekdays && <Text style={[styles.weekday, (index === 0 || isRinged) && styles.weekdayStrong, isRinged && styles.emphasis]}>{weekday}</Text>}
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  column: { width: 44, alignItems: 'center', gap: 8 },
  dotArea: { justifyContent: 'center', alignItems: 'center' },
  ring: { position: 'absolute', borderWidth: RING_WIDTH, borderColor: COLORS.likelyDot },
  percent: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.faint, fontVariant: ['tabular-nums'] },
  percentStrong: { color: COLORS.ink },
  weekday: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.faint },
  weekdayStrong: { color: COLORS.ink },
  emphasis: { fontFamily: FONTS.bodySemiBold },
});
