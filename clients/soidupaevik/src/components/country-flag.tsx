import { StyleSheet, View } from 'react-native';

import type { Country } from '../country/country';

const FLAG_WIDTH = 18;
const FLAG_HEIGHT = 12;
const ESTONIA_COLORS = ['#0072CE', '#000000', '#FFFFFF'];
const FINLAND_BLUE = '#003580';
const FINLAND_WHITE = '#FFFFFF';

const EstoniaFlag = () => (
  <View style={flagStyles.frame}>
    {ESTONIA_COLORS.map((color) => (
      <View key={color} style={[flagStyles.stripe, { backgroundColor: color }]} />
    ))}
  </View>
);

const FinlandFlag = () => (
  <View style={[flagStyles.frame, { backgroundColor: FINLAND_WHITE }]}>
    <View style={flagStyles.finlandHorizontal} />
    <View style={flagStyles.finlandVertical} />
  </View>
);

export const CountryFlag = ({ country }: { country: Country }) => (country === 'fi' ? <FinlandFlag /> : <EstoniaFlag />);

const flagStyles = StyleSheet.create({
  frame: { width: FLAG_WIDTH, height: FLAG_HEIGHT, borderRadius: 2, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: '#C9CCC6' },
  stripe: { flex: 1 },
  finlandHorizontal: { position: 'absolute', left: 0, right: 0, top: 4, height: 3, backgroundColor: FINLAND_BLUE },
  finlandVertical: { position: 'absolute', top: 0, bottom: 0, left: 5, width: 3, backgroundColor: FINLAND_BLUE },
});
