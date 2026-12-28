import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { bodyStyles, CountedSwitch, OdometerFields, PurposeFields, TripStats } from '../components/trip-body';
import { TripMap } from '../components/trip-map';
import { BigNumberInput, Button, Field, Title } from '../components/ui';
import { getFullDateText, getGroupedNumber, getKmText, getTimeText } from '../format';
import { useStrings } from '../i18n/strings-context';
import { COLORS, FONTS } from '../theme';
import { getHasCoordinates, type TripPoints } from '../trips/map-camera';
import type { ManualTripFinish, ManualTripState } from '../trips/trip';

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
        <Title>{strings.newTrip}</Title>
        <BigNumberInput label={strings.odometerNowKm} value={odometerText} onChangeText={setOdometerText} hint={isFirstTrip ? strings.odometerFirstHint : strings.odometerLastHint} />
        <PurposeFields purpose={purpose} onChange={setPurpose} />
        {carPlate === '' ? <Field label={strings.carPlate} value={plateText} onChangeText={setPlateText} placeholder="123 ABC" autoCapitalize="characters" /> : null}
      </ScrollView>
      <View style={[flowStyles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Button
          title={strings.go}
          variant="accent"
          onPress={() => onStart({ odometerStart: Number(odometerText) || 0, purpose: purpose.trim(), carPlate: plateText.trim() })}
          isDisabled={odometerText === ''}
        />
      </View>
    </KeyboardAvoidingView>
  );
};

type EndTripScreenProps = {
  state: ManualTripState;
  ratePerKm: number;
  onSave: (finish: ManualTripFinish) => void;
};

const getStatePoints = (state: ManualTripState): TripPoints => ({
  startLatitude: state.startLatitude,
  startLongitude: state.startLongitude,
  endLatitude: state.lastLatitude,
  endLongitude: state.lastLongitude,
  startLabel: '',
  endLabel: '',
});

export const EndTripScreen = ({ state, ratePerKm, onSave }: EndTripScreenProps) => {
  const strings = useStrings();
  const insets = useSafeAreaInsets();
  const [endedAt] = useState(() => Date.now());
  const [isCounted, setIsCounted] = useState(true);
  const [purpose, setPurpose] = useState(state.purpose);
  const [odometerStartText, setOdometerStartText] = useState(String(Math.round(state.odometerStart)));
  const [odometerEndText, setOdometerEndText] = useState(String(Math.round(state.odometerStart + state.distanceKm)));
  const odometerStart = Number(odometerStartText) || 0;
  const odometerEnd = Number(odometerEndText) || 0;
  const odometerKm = odometerEnd - odometerStart;
  const points = getStatePoints(state);
  return (
    <KeyboardAvoidingView behavior="padding" style={[flowStyles.screen, { paddingTop: insets.top + 16 }]}>
      <ScrollView contentContainerStyle={flowStyles.content} keyboardShouldPersistTaps="handled">
        {getHasCoordinates(points) ? <TripMap trip={points} tripStartedAt={state.startedAt} /> : null}
        <View>
          <Text style={[bodyStyles.title, isCounted ? null : bodyStyles.faint]}>{strings.tripFinished}</Text>
          <Text style={bodyStyles.muted}>{`${getFullDateText(state.startedAt)} · ${getTimeText(state.startedAt)}-${getTimeText(endedAt)}`}</Text>
        </View>
        <TripStats distanceKm={odometerKm > 0 ? odometerKm : state.distanceKm} durationMs={endedAt - state.startedAt} ratePerKm={ratePerKm} isCounted={isCounted} />
        <CountedSwitch isCounted={isCounted} onChange={setIsCounted} />
        {isCounted ? <PurposeFields purpose={purpose} onChange={setPurpose} /> : null}
        <OdometerFields
          startText={odometerStartText}
          endText={odometerEndText}
          onStartChange={setOdometerStartText}
          onEndChange={setOdometerEndText}
          hint={strings.getGpsSum(getGroupedNumber(state.odometerStart), getKmText(state.distanceKm))}
        />
      </ScrollView>
      <View style={[flowStyles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Button
          title={strings.done}
          variant="accent"
          onPress={() => onSave({ odometerStart, odometerEnd, purpose: isCounted ? purpose.trim() : '', isCounted, endedAt })}
          isDisabled={odometerEnd < odometerStart}
        />
      </View>
    </KeyboardAvoidingView>
  );
};

const flowStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 22, gap: 16, paddingBottom: 24 },
  cancel: { alignSelf: 'flex-start', paddingVertical: 10 },
  cancelText: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.muted },
  footer: { paddingHorizontal: 22, paddingTop: 8 },
});
