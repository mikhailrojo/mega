import { ScrollView, StyleSheet, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Flag } from '../components/Flag';
import { SettingsRow } from '../components/SettingsRow';
import { COLORS, FONTS, SPACING } from '../constants/theme';
import { LIVE_COUNTRY_CODES } from '../settings/settings';
import { useSettings, useStrings } from '../settings/SettingsProvider';
import type { RootNavigation } from '../navigation/types';

export const CountryScreen = () => {
  const navigation = useNavigation<RootNavigation>();
  const { country, setCountry } = useSettings();
  const strings = useStrings();
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title} accessibilityRole="header">
        {strings.chooseCountry}
      </Text>
      {LIVE_COUNTRY_CODES.map((countryCode) => (
        <SettingsRow
          key={countryCode}
          label={strings.countries[countryCode]}
          leading={<Flag country={countryCode} />}
          isSelected={countryCode === country}
          onPress={() => {
            setCountry(countryCode);
            navigation.goBack();
          }}
        />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.ground },
  content: { padding: SPACING.screen + SPACING.cardHorizontal, paddingTop: 28, gap: 4 },
  title: { fontFamily: FONTS.displayBold, fontSize: 20, color: COLORS.ink, marginBottom: 12 },
});
