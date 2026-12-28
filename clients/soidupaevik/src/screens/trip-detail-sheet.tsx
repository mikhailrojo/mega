import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SheetModal } from '../components/sheet-modal';
import { bodyStyles, CountedSwitch, OdometerFields, PurposeFields, TripStats } from '../components/trip-body';
import { TripMap } from '../components/trip-map';
import { getFullDateText, getTimeText } from '../format';
import { useStrings } from '../i18n/strings-context';
import type { TripChanges } from '../storage/database';
import { COLORS, FONTS } from '../theme';
import { getHasCoordinates } from '../trips/map-camera';
import { getIsCounted } from '../trips/month';
import type { Trip } from '../trips/trip';

type TripDetailSheetProps = {
  trip: Trip | null;
  ratePerKm: number;
  isSample: boolean;
  onClose: () => void;
  onChange: (trip: Trip, changes: TripChanges) => Promise<undefined>;
  onRemove: (trip: Trip) => Promise<undefined>;
};

export const TripDetailSheet = ({ trip, ...props }: TripDetailSheetProps) => (trip === null ? null : <TripDetailContent key={trip.id} trip={trip} {...props} />);

type TripDetailContentProps = Omit<TripDetailSheetProps, 'trip'> & { trip: Trip };

const TripDetailContent = ({ trip, ratePerKm, isSample, onClose, onChange, onRemove }: TripDetailContentProps) => {
  const strings = useStrings();
  const [isCounted, setIsCounted] = useState(getIsCounted(trip));
  const [purpose, setPurpose] = useState(trip.purpose);
  const [odometerStartText, setOdometerStartText] = useState(String(Math.round(trip.odometerStart)));
  const [odometerEndText, setOdometerEndText] = useState(String(Math.round(trip.odometerEnd)));

  const save = async () => {
    const odometerStart = Number(odometerStartText) || trip.odometerStart;
    const odometerEnd = Number(odometerEndText) || trip.odometerEnd;
    const odometerKm = odometerEnd - odometerStart;
    const isOdometerChanged = odometerStart !== Math.round(trip.odometerStart) || odometerEnd !== Math.round(trip.odometerEnd);
    await onChange(trip, {
      kind: isCounted ? 'work' : 'personal',
      purpose: purpose.trim(),
      odometerStart,
      odometerEnd,
      distanceKm: odometerKm > 0 && isOdometerChanged ? odometerKm : trip.distanceKm,
    });
    onClose();
  };

  const remove = () =>
    Alert.alert(strings.deleteTrip, strings.deleteConfirm, [
      { text: strings.cancel, style: 'cancel' },
      {
        text: strings.deleteAction,
        style: 'destructive',
        onPress: () => void onRemove(trip).then(onClose),
      },
    ]);

  return (
    <SheetModal onClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={sheetStyles.screen}>
        <ScrollView contentContainerStyle={sheetStyles.content} keyboardShouldPersistTaps="handled">
          <View style={sheetStyles.header}>
            <Pressable accessibilityRole="button" onPress={onClose} hitSlop={12}>
              <Text style={sheetStyles.link}>{strings.cancel}</Text>
            </Pressable>
            {isSample ? <Text style={sheetStyles.sampleTag}>{strings.sampleTag}</Text> : null}
            <Pressable accessibilityRole="button" onPress={() => void save()} hitSlop={12}>
              <Text style={[sheetStyles.link, sheetStyles.linkStrong]}>{strings.done}</Text>
            </Pressable>
          </View>
          {getHasCoordinates(trip) ? <TripMap trip={trip} tripStartedAt={trip.startedAt} /> : null}
          <View>
            <Text style={[bodyStyles.title, isCounted ? null : bodyStyles.faint]}>{`${trip.startLabel || '…'} → ${trip.endLabel || '…'}`}</Text>
            <Text style={bodyStyles.muted}>{`${getFullDateText(trip.startedAt)} · ${getTimeText(trip.startedAt)}-${getTimeText(trip.endedAt)}`}</Text>
          </View>
          <TripStats distanceKm={trip.distanceKm} durationMs={trip.endedAt - trip.startedAt} ratePerKm={ratePerKm} isCounted={isCounted} />
          <CountedSwitch isCounted={isCounted} onChange={setIsCounted} />
          {isCounted ? <PurposeFields purpose={purpose} onChange={setPurpose} /> : null}
          <OdometerFields startText={odometerStartText} endText={odometerEndText} onStartChange={setOdometerStartText} onEndChange={setOdometerEndText} />
          <Pressable accessibilityRole="button" onPress={remove} hitSlop={8} style={sheetStyles.delete}>
            <Text style={sheetStyles.deleteText}>{strings.deleteTrip}</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SheetModal>
  );
};

const sheetStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 22, gap: 16, paddingBottom: 48 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  link: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.muted },
  linkStrong: { fontFamily: FONTS.semibold, color: COLORS.ink },
  sampleTag: { fontFamily: FONTS.semibold, fontSize: 12, color: COLORS.groundInk, backgroundColor: COLORS.ground, borderRadius: 7, paddingHorizontal: 8, paddingVertical: 2, overflow: 'hidden' },
  delete: { alignSelf: 'center', paddingVertical: 12 },
  deleteText: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.danger },
});
