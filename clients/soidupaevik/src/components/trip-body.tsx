import { StyleSheet, Switch, Text, View } from 'react-native';

import { getEuroText, getKmText } from '../format';
import { useStrings } from '../i18n/strings-context';
import { COLORS, FONTS } from '../theme';
import { Chip, Field } from './ui';

const CENTS = 100;
const MS_PER_MINUTE = 60000;

type TripStatsProps = {
  distanceKm: number;
  durationMs: number;
  ratePerKm: number;
  isCounted: boolean;
};

export const TripStats = ({ distanceKm, durationMs, ratePerKm, isCounted }: TripStatsProps) => {
  const strings = useStrings();
  const euroText = isCounted ? `${getEuroText(Math.round(distanceKm * ratePerKm * CENTS) / CENTS)} €` : '-';
  return (
    <View style={bodyStyles.stats}>
      <View>
        <Text style={bodyStyles.label}>{strings.km}</Text>
        <Text style={bodyStyles.statValue}>{getKmText(distanceKm)}</Text>
      </View>
      <View>
        <Text style={bodyStyles.label}>{strings.inReportShort}</Text>
        <Text style={[bodyStyles.statValue, isCounted ? null : bodyStyles.faint]}>{euroText}</Text>
      </View>
      <View>
        <Text style={bodyStyles.label}>{strings.tripTime}</Text>
        <Text style={bodyStyles.statValue}>{`${Math.max(0, Math.round(durationMs / MS_PER_MINUTE))} ${strings.minutes}`}</Text>
      </View>
    </View>
  );
};

type CountedSwitchProps = {
  isCounted: boolean;
  onChange: (isCounted: boolean) => void;
};

export const CountedSwitch = ({ isCounted, onChange }: CountedSwitchProps) => {
  const strings = useStrings();
  return (
    <View style={bodyStyles.switchRow}>
      <View style={bodyStyles.switchText}>
        <Text style={bodyStyles.switchTitle}>{strings.notCountedTitle}</Text>
        <Text style={bodyStyles.label}>{isCounted ? strings.notCountedHint : strings.notCountedOdometerHint}</Text>
      </View>
      <Switch accessibilityLabel={strings.notCountedTitle} value={!isCounted} onValueChange={(isIgnored) => onChange(!isIgnored)} trackColor={{ true: COLORS.ground, false: COLORS.line }} />
    </View>
  );
};

type PurposeFieldsProps = {
  purpose: string;
  onChange: (purpose: string) => void;
};

export const PurposeFields = ({ purpose, onChange }: PurposeFieldsProps) => {
  const strings = useStrings();
  return (
    <>
      <Field label={strings.purposeOptional} value={purpose} onChangeText={onChange} placeholder={strings.purposePlaceholder} autoCapitalize="sentences" />
      <View style={bodyStyles.chips}>
        {strings.purposes.map((option) => (
          <Chip key={option} label={option} isSelected={purpose === option} onPress={() => onChange(purpose === option ? '' : option)} />
        ))}
      </View>
    </>
  );
};

type OdometerFieldsProps = {
  startText: string;
  endText: string;
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
  hint?: string;
};

export const OdometerFields = ({ startText, endText, onStartChange, onEndChange, hint }: OdometerFieldsProps) => {
  const strings = useStrings();
  return (
    <View style={bodyStyles.odometerBlock}>
      <View style={bodyStyles.odometers}>
        <View style={bodyStyles.odometerCell}>
          <Field label={strings.odometerStart} value={startText} onChangeText={onStartChange} keyboardType="number-pad" />
        </View>
        <View style={bodyStyles.odometerCell}>
          <Field label={strings.odometerFinish} value={endText} onChangeText={onEndChange} keyboardType="number-pad" />
        </View>
      </View>
      {hint ? <Text style={bodyStyles.label}>{hint}</Text> : null}
    </View>
  );
};

export const bodyStyles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: 24 },
  label: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  statValue: { fontFamily: FONTS.number, fontSize: 23, lineHeight: 29, letterSpacing: -0.6, color: COLORS.ink },
  faint: { color: COLORS.faint },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: COLORS.softLine },
  switchText: { flex: 1, gap: 2 },
  switchTitle: { fontFamily: FONTS.medium, fontSize: 16, color: COLORS.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  odometerBlock: { gap: 6 },
  odometers: { flexDirection: 'row', gap: 16 },
  odometerCell: { flex: 1 },
  title: { fontFamily: FONTS.semibold, fontSize: 24, lineHeight: 30, color: COLORS.ink },
  muted: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.muted },
});
