import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BigNumberInput, Button, Chip, Field, Muted, Title } from '../components/ui';
import { PURPOSES } from '../constants';
import { getGroupedNumber, getKmText } from '../format';
import { STRINGS } from '../strings';
import { COLORS, FONTS } from '../theme';
import type { ManualTripState } from '../trips/trip';
import { getManualTripState, setManualActivityRefreshed } from '../trips/trip-service';

const POLL_INTERVAL_MS = 2000;

const PurposePicker = ({ purpose, onPick }: { purpose: string; onPick: (purpose: string) => void }) => (
  <View style={flowStyles.chips}>
    {PURPOSES.map((option) => (
      <Chip key={option} label={option} isSelected={purpose === option} onPress={() => onPick(purpose === option ? '' : option)} />
    ))}
  </View>
);

type StartTripScreenProps = {
  odometer: number;
  onCancel: () => void;
  onStart: (odometerStart: number, purpose: string) => void;
};

export const StartTripScreen = ({ odometer, onCancel, onStart }: StartTripScreenProps) => {
  const insets = useSafeAreaInsets();
  const [odometerText, setOdometerText] = useState(String(Math.round(odometer)));
  const [purpose, setPurpose] = useState('');
  return (
    <KeyboardAvoidingView behavior="padding" style={[flowStyles.screen, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12 }]}>
      <ScrollView contentContainerStyle={flowStyles.content} keyboardShouldPersistTaps="handled">
        <Pressable accessibilityRole="button" onPress={onCancel} style={flowStyles.cancel}>
          <Text style={flowStyles.cancelText}>{STRINGS.cancel}</Text>
        </Pressable>
        <Title>{STRINGS.odometerNow}</Title>
        <Muted>{STRINGS.odometerHint}</Muted>
        <BigNumberInput label={STRINGS.odometerLabel} value={odometerText} onChangeText={setOdometerText} />
        <Text style={flowStyles.label}>{STRINGS.purpose}</Text>
        <PurposePicker purpose={purpose} onPick={setPurpose} />
      </ScrollView>
      <View style={flowStyles.footer}>
        <Button title={STRINGS.confirmStart} variant="green" onPress={() => onStart(Number(odometerText) || 0, purpose)} isDisabled={odometerText === ''} />
      </View>
    </KeyboardAvoidingView>
  );
};

type DrivingScreenProps = {
  onFinish: (state: ManualTripState) => void;
};

export const DrivingScreen = ({ onFinish }: DrivingScreenProps) => {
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
      <Text style={flowStyles.nightMuted}>{state?.purpose ? `${STRINGS.driving} · ${state.purpose.toLowerCase()}` : STRINGS.driving}</Text>
      <View style={flowStyles.nightCenter}>
        <Text style={flowStyles.nightKm}>{getKmText(state?.distanceKm ?? 0)}</Text>
        <Text style={flowStyles.nightLabel}>{STRINGS.gpsKm}</Text>
        <Text style={flowStyles.nightMuted}>{`Старт: одометр ${getGroupedNumber(state?.odometerStart ?? 0)}`}</Text>
        <Text style={flowStyles.nightMuted}>{STRINGS.backgroundHint}</Text>
      </View>
      <Button title={STRINGS.finish} variant="light" onPress={() => state !== null && onFinish(state)} isDisabled={state === null} />
    </View>
  );
};

type EndTripScreenProps = {
  state: ManualTripState;
  onSave: (odometerEnd: number, purpose: string, comment: string) => void;
  onDiscard: () => void;
};

export const EndTripScreen = ({ state, onSave, onDiscard }: EndTripScreenProps) => {
  const insets = useSafeAreaInsets();
  const [odometerText, setOdometerText] = useState(String(Math.round(state.odometerStart + state.distanceKm)));
  const [purpose, setPurpose] = useState(state.purpose);
  const [comment, setComment] = useState('');
  const odometerEnd = Number(odometerText) || 0;
  return (
    <KeyboardAvoidingView behavior="padding" style={[flowStyles.screen, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 12 }]}>
      <ScrollView contentContainerStyle={flowStyles.content} keyboardShouldPersistTaps="handled">
        <Title>{STRINGS.tripFinished}</Title>
        <Muted>{`${getGroupedNumber(state.odometerStart)} + ${getKmText(state.distanceKm)} км по GPS`}</Muted>
        <BigNumberInput label={STRINGS.odometerEnd} value={odometerText} onChangeText={setOdometerText} />
        <Text style={flowStyles.label}>{STRINGS.purpose}</Text>
        <PurposePicker purpose={purpose} onPick={setPurpose} />
        <Field label={STRINGS.comment} value={comment} onChangeText={setComment} placeholder="Например: встреча с клиентом" />
        <Pressable accessibilityRole="button" onPress={onDiscard} style={flowStyles.cancel}>
          <Text style={flowStyles.cancelText}>Не сохранять поездку</Text>
        </Pressable>
      </ScrollView>
      <View style={flowStyles.footer}>
        <Button
          title={STRINGS.save}
          variant="green"
          onPress={() => onSave(odometerEnd, purpose || STRINGS.defaultPurpose, comment)}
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
  footer: { paddingHorizontal: 22 },
  night: { flex: 1, backgroundColor: COLORS.night, paddingHorizontal: 22, gap: 10 },
  nightCenter: { flex: 1, justifyContent: 'center', gap: 8 },
  nightKm: { fontFamily: FONTS.serif, fontSize: 120, lineHeight: 120, color: COLORS.nightInk },
  nightLabel: { fontFamily: FONTS.regular, fontSize: 17, color: COLORS.nightMuted, marginBottom: 18 },
  nightMuted: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.nightMuted },
});
