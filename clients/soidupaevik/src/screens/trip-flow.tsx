import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BigNumberInput, Button, Chip, Field, Muted, Title } from '../components/ui';
import { getGroupedNumber, getKmText } from '../format';
import { useStrings } from '../i18n/strings-context';
import { COLORS, FONTS } from '../theme';
import type { ManualTripState } from '../trips/trip';
import { getManualTripState, setManualActivityRefreshed } from '../trips/trip-service';

const POLL_INTERVAL_MS = 2000;

const PurposePicker = ({ purpose, onPick }: { purpose: string; onPick: (purpose: string) => void }) => {
  const strings = useStrings();
  return (
    <View style={flowStyles.chips}>
      {strings.purposes.map((option) => (
        <Chip key={option} label={option} isSelected={purpose === option} onPress={() => onPick(purpose === option ? '' : option)} />
      ))}
    </View>
  );
};

export type TripStartInput = {
  odometerStart: number;
  purpose: string;
  carPlate: string;
};

type StartTripScreenProps = {
  odometer: number;
  carPlate: string;
  onCancel: () => void;
  onStart: (input: TripStartInput) => void;
};

export const StartTripScreen = ({ odometer, carPlate, onCancel, onStart }: StartTripScreenProps) => {
  const strings = useStrings();
  const insets = useSafeAreaInsets();
  const isFirstTrip = odometer === 0;
  const [odometerText, setOdometerText] = useState(isFirstTrip ? '' : String(Math.round(odometer)));
  const [plateText, setPlateText] = useState(carPlate);
  const [purpose, setPurpose] = useState('');
  return (
    <KeyboardAvoidingView behavior="padding" style={[flowStyles.screen, { paddingTop: insets.top + 8 }]}>
      <ScrollView contentContainerStyle={flowStyles.content} keyboardShouldPersistTaps="handled">
        <Pressable accessibilityRole="button" onPress={onCancel} style={flowStyles.cancel}>
          <Text style={flowStyles.cancelText}>{strings.cancel}</Text>
        </Pressable>
        <Title>{strings.odometerNow}</Title>
        <Muted>{isFirstTrip ? strings.odometerFirstHint : strings.odometerHint}</Muted>
        <BigNumberInput label={strings.odometerLabel} value={odometerText} onChangeText={setOdometerText} />
        {carPlate === '' ? <Field label={strings.carPlate} value={plateText} onChangeText={setPlateText} placeholder="123 ABC" autoCapitalize="characters" /> : null}
        <Text style={flowStyles.label}>{strings.purpose}</Text>
        <PurposePicker purpose={purpose} onPick={setPurpose} />
      </ScrollView>
      <View style={[flowStyles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Button
          title={strings.confirmStart}
          variant="green"
          onPress={() => onStart({ odometerStart: Number(odometerText) || 0, purpose, carPlate: plateText.trim() })}
          isDisabled={odometerText === ''}
        />
      </View>
    </KeyboardAvoidingView>
  );
};

type DrivingScreenProps = {
  onFinish: (state: ManualTripState) => void;
};

export const DrivingScreen = ({ onFinish }: DrivingScreenProps) => {
  const strings = useStrings();
  const insets = useSafeAreaInsets();
  const [state, setState] = useState<ManualTripState | null>(null);
  useEffect(() => {
    const load = async () => {
      const manualState = await getManualTripState();
      setState(manualState);
      if (manualState !== null) {
        await setManualActivityRefreshed(manualState);
      }
    };
    void load();
    const timer = setInterval(() => void load(), POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);
  return (
    <View style={[flowStyles.night, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 12 }]}>
      <Text style={flowStyles.nightMuted}>{state?.purpose ? `${strings.driving} · ${state.purpose.toLowerCase()}` : strings.driving}</Text>
      <View style={flowStyles.nightCenter}>
        <Text style={flowStyles.nightKm} adjustsFontSizeToFit numberOfLines={1}>
          {getKmText(state?.distanceKm ?? 0)}
        </Text>
        <Text style={flowStyles.nightLabel}>{strings.gpsKm}</Text>
        <Text style={flowStyles.nightMuted}>{strings.getStartOdometer(getGroupedNumber(state?.odometerStart ?? 0))}</Text>
        <Text style={flowStyles.nightMuted}>{strings.backgroundHint}</Text>
      </View>
      <Button title={strings.finish} variant="light" onPress={() => state !== null && onFinish(state)} isDisabled={state === null} />
    </View>
  );
};

type EndTripScreenProps = {
  state: ManualTripState;
  onSave: (odometerEnd: number, purpose: string, comment: string) => void;
  onDiscard: () => void;
};

export const EndTripScreen = ({ state, onSave, onDiscard }: EndTripScreenProps) => {
  const strings = useStrings();
  const insets = useSafeAreaInsets();
  const [odometerText, setOdometerText] = useState(String(Math.round(state.odometerStart + state.distanceKm)));
  const [purpose, setPurpose] = useState(state.purpose);
  const [comment, setComment] = useState('');
  const odometerEnd = Number(odometerText) || 0;
  return (
    <KeyboardAvoidingView behavior="padding" style={[flowStyles.screen, { paddingTop: insets.top + 16 }]}>
      <ScrollView contentContainerStyle={flowStyles.content} keyboardShouldPersistTaps="handled">
        <Title>{strings.tripFinished}</Title>
        <Muted>{strings.getGpsSum(getGroupedNumber(state.odometerStart), getKmText(state.distanceKm))}</Muted>
        <BigNumberInput label={strings.odometerEnd} value={odometerText} onChangeText={setOdometerText} />
        <Text style={flowStyles.label}>{strings.purpose}</Text>
        <PurposePicker purpose={purpose} onPick={setPurpose} />
        <Field label={strings.comment} value={comment} onChangeText={setComment} placeholder={strings.commentPlaceholder} />
        <Pressable accessibilityRole="button" onPress={onDiscard} style={flowStyles.cancel}>
          <Text style={flowStyles.cancelText}>{strings.discardTrip}</Text>
        </Pressable>
      </ScrollView>
      <View style={[flowStyles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Button
          title={strings.save}
          variant="green"
          onPress={() => onSave(odometerEnd, purpose || strings.defaultPurpose, comment)}
          isDisabled={odometerEnd < state.odometerStart}
        />
      </View>
    </KeyboardAvoidingView>
  );
};

const flowStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 22, gap: 18, paddingBottom: 24 },
  cancel: { alignSelf: 'flex-start', paddingVertical: 10 },
  cancelText: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.muted },
  label: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  footer: { paddingHorizontal: 22, paddingTop: 8 },
  night: { flex: 1, backgroundColor: COLORS.night, paddingHorizontal: 22, gap: 10 },
  nightCenter: { flex: 1, justifyContent: 'center', gap: 8 },
  nightKm: { fontFamily: FONTS.number, fontSize: 104, lineHeight: 120, letterSpacing: -3, color: COLORS.nightInk },
  nightLabel: { fontFamily: FONTS.regular, fontSize: 17, color: COLORS.nightMuted, marginBottom: 18 },
  nightMuted: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.nightMuted },
});
