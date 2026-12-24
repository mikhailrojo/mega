import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Flag } from './Flag';
import { COLORS, FONTS } from '../constants/theme';
import { useSettings, useStrings } from '../settings/SettingsProvider';
import type { RootNavigation } from '../navigation/types';
import { LIVE_COUNTRY_CODES } from '../settings/settings';

const ICON_SIZE = 22;

export const HeaderControls = () => {
  const navigation = useNavigation<RootNavigation>();
  const { country } = useSettings();
  const strings = useStrings();
  const hasCountryChoice = LIVE_COUNTRY_CODES.length > 1;
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${strings.country}: ${strings.countries[country]}`}
        disabled={!hasCountryChoice}
        onPress={() => navigation.navigate('Country')}
        style={styles.countryButton}
      >
        <Flag country={country} />
        <Text style={styles.countryName}>{strings.countries[country]}</Text>
        {hasCountryChoice && (
          <Svg width={10} height={10} viewBox="0 0 10 10" accessibilityElementsHidden>
            <Path d="M2 3.5l3 3 3-3" fill="none" stroke={COLORS.muted} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        )}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={strings.settings}
        onPress={() => navigation.navigate('Settings')}
        style={styles.iconButton}
      >
        <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke={COLORS.ink} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <Circle cx={12} cy={12} r={3} />
          <Path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
        </Svg>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  countryButton: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingRight: 8 },
  countryName: { fontFamily: FONTS.bodySemiBold, fontSize: 17, color: COLORS.ink },
  iconButton: { width: ICON_SIZE * 2, height: ICON_SIZE * 2, alignItems: 'center', justifyContent: 'center' },
});
