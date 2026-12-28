import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { bodyStyles, CountedSwitch, OdometerFields, PurposeFields, TripStats } from '../components/trip-body';
import { TripMap } from '../components/trip-map';
import { BigNumberInput, Button, Field, Title } from '../components/ui';
import { getFullDateText, getGroupedNumber, getKmText, getTimeText } from '../format';
import { useStrings } from '../i18n/strings-context';
import { COLORS, FONTS } from '../theme';
import { getHasCoordinates, type TripPoints } from '../trips/map-camera';
import type { ManualTripFinish, ManualTripPlaces, ManualTripState } from '../trips/trip';
import { getAddedTripRoute, type AddedTripRoute } from '../trips/added-trip-route';
import { KeyboardScreen } from '../components/keyboard-screen';

const ROUTE_DELAY_MS = 800;

const getRoutePlaces = (route: AddedTripRoute | null, fromName: string, toName: string): ManualTripPlaces | null =>
  route === null
    ? null
    : {
        startLabel: fromName.trim(),
        endLabel: toName.trim(),
        startLatitude: route.from.latitude,
        startLongitude: route.from.longitude,
        endLatitude: route.to.latitude,
        endLongitude: route.to.longitude,
        points: route.points,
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
    <KeyboardScreen
      style={[flowStyles.screen, { paddingTop: insets.top + 8 }]}
      contentContainerStyle={flowStyles.content}
      footer={
        <View style={[flowStyles.footer, { paddingBottom: insets.bottom + 12 }]}>
          <Button
            title={strings.go}
            variant="accent"
            onPress={() => onStart({ odometerStart: Number(odometerText) || 0, purpose: purpose.trim(), carPlate: plateText.trim() })}
            isDisabled={odometerText === ''}
          />
        </View>
      }
    >
      <Pressable accessibilityRole="button" onPress={onCancel} style={flowStyles.cancel}>
        <Text style={flowStyles.cancelText}>{strings.cancel}</Text>
      </Pressable>
      <Title>{strings.newTrip}</Title>
      <BigNumberInput label={strings.odometerNowKm} value={odometerText} onChangeText={setOdometerText} hint={isFirstTrip ? strings.odometerFirstHint : strings.odometerLastHint} />
      <PurposeFields purpose={purpose} onChange={setPurpose} />
      {carPlate === '' ? <Field label={strings.carPlate} value={plateText} onChangeText={setPlateText} placeholder={strings.platePlaceholder} autoCapitalize="characters" /> : null}
    </KeyboardScreen>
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
  const [endedAt] = useState(() => state.endedAt ?? Date.now());
  const [isCounted, setIsCounted] = useState(true);
  const [purpose, setPurpose] = useState(state.purpose);
  const [odometerStartText, setOdometerStartText] = useState(String(Math.round(state.odometerStart)));
  const [odometerEndText, setOdometerEndText] = useState(String(Math.round(state.odometerStart + state.distanceKm)));
  const odometerStart = Number(odometerStartText) || 0;
  const odometerEnd = Number(odometerEndText) || 0;
  const odometerKm = odometerEnd - odometerStart;
  const points = getStatePoints(state);
  const hasMap = getHasCoordinates(points);
  const [fromName, setFromName] = useState('');
  const [toName, setToName] = useState('');
  const [route, setRoute] = useState<AddedTripRoute | null>(null);
  const hasPlaces = fromName.trim() !== '' && toName.trim() !== '';

  useEffect(() => {
    if (hasMap || !hasPlaces) {
      return undefined;
    }
    let isCurrent = true;
    const timer = setTimeout(() => {
      void getAddedTripRoute(fromName, toName).then((foundRoute) => {
        if (!isCurrent) {
          return;
        }
        setRoute(foundRoute);
      });
    }, ROUTE_DELAY_MS);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [hasMap, hasPlaces, fromName, toName]);

  const places = hasPlaces ? getRoutePlaces(route, fromName, toName) : null;
  const routeKm = places === null || route === null ? null : route.km;
  const savedOdometerEnd = odometerKm <= 0 && routeKm !== null ? Math.round(odometerStart + routeKm) : odometerEnd;
  const shownKm = odometerKm > 0 ? odometerKm : (routeKm ?? state.distanceKm);
  return (
    <KeyboardScreen
      style={[flowStyles.screen, { paddingTop: insets.top + 16 }]}
      contentContainerStyle={flowStyles.content}
      footer={
        <View style={[flowStyles.footer, { paddingBottom: insets.bottom + 12 }]}>
          <Button
            title={strings.done}
            variant="accent"
            onPress={() => onSave({ odometerStart, odometerEnd: savedOdometerEnd, purpose: isCounted ? purpose.trim() : '', isCounted, endedAt, places })}
            isDisabled={odometerEnd < odometerStart}
          />
        </View>
      }
    >
      {hasMap ? <TripMap trip={points} tripStartedAt={state.startedAt} /> : null}
      <View>
        <Text style={[bodyStyles.title, isCounted ? null : bodyStyles.faint]}>{strings.tripFinished}</Text>
        <Text style={bodyStyles.muted}>{`${getFullDateText(state.startedAt)} · ${getTimeText(state.startedAt)}-${getTimeText(endedAt)}`}</Text>
      </View>
      <TripStats distanceKm={shownKm} durationMs={endedAt - state.startedAt} ratePerKm={ratePerKm} isCounted={isCounted} />
      <CountedSwitch isCounted={isCounted} onChange={setIsCounted} />
      {hasMap ? null : (
        <View style={flowStyles.places}>
          <Field label={strings.fromLabel} value={fromName} onChangeText={setFromName} autoCapitalize="words" />
          <Field label={strings.toLabel} value={toName} onChangeText={setToName} autoCapitalize="words" />
          {routeKm === null ? null : <Text style={bodyStyles.label}>{strings.getEndRouteKm(getKmText(routeKm))}</Text>}
        </View>
      )}
      {isCounted ? <PurposeFields purpose={purpose} onChange={setPurpose} /> : null}
      <OdometerFields
        startText={odometerStartText}
        endText={odometerEndText}
        onStartChange={setOdometerStartText}
        onEndChange={setOdometerEndText}
        hint={strings.getGpsSum(getGroupedNumber(state.odometerStart), getKmText(state.distanceKm))}
      />
    </KeyboardScreen>
  );
};

const flowStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 22, gap: 16, paddingBottom: 24 },
  cancel: { alignSelf: 'flex-start', paddingVertical: 10 },
  cancelText: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.muted },
  footer: { paddingHorizontal: 22, paddingTop: 8 },
  places: { gap: 4 },
});
