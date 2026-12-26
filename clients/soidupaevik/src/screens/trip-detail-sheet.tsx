import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, Chip, Field, Row } from '../components/ui';
import { PURPOSES } from '../constants';
import { getDateText, getEuroText, getFullDateText, getKmText, getTimeText } from '../format';
import { getTripEdits, removeTrip, setTripChanges } from '../storage/database';
import { STRINGS } from '../strings';
import { COLORS, FONTS } from '../theme';
import type { Trip, TripEdit, TripKind } from '../trips/trip';

type TripDetailSheetProps = {
  trip: Trip | null;
  ratePerKm: number;
  onClose: () => void;
  onChanged: () => void;
};

const FIELD_NAMES: Record<string, string> = {
  created: 'записано',
  kind: 'тип',
  purpose: 'цель',
  odometerStart: 'одометр начало',
  odometerEnd: 'одометр конец',
  distanceKm: 'км',
};

const getEditText = (edit: TripEdit): string =>
  edit.field === 'created'
    ? `${getDateText(edit.editedAt)} ${getTimeText(edit.editedAt)} - записано (${edit.newValue === 'manual' ? 'вручную' : 'автоматически'})`
    : `${getDateText(edit.editedAt)} ${getTimeText(edit.editedAt)} - ${FIELD_NAMES[edit.field] ?? edit.field}: ${edit.oldValue} → ${edit.newValue}`;

export const TripDetailSheet = ({ trip, ratePerKm, onClose, onChanged }: TripDetailSheetProps) =>
  trip === null ? null : <TripDetailContent key={trip.id} trip={trip} ratePerKm={ratePerKm} onClose={onClose} onChanged={onChanged} />;

type TripDetailContentProps = Omit<TripDetailSheetProps, 'trip'> & { trip: Trip };

const TripDetailContent = ({ trip, ratePerKm, onClose, onChanged }: TripDetailContentProps) => {
  const [kind, setKind] = useState<TripKind>(trip.kind === 'pending' ? 'work' : trip.kind);
  const [purpose, setPurpose] = useState(trip.purpose);
  const [odometerStartText, setOdometerStartText] = useState(String(Math.round(trip.odometerStart)));
  const [odometerEndText, setOdometerEndText] = useState(String(Math.round(trip.odometerEnd)));
  const [edits, setEdits] = useState<TripEdit[]>([]);

  useEffect(() => {
    void getTripEdits(trip.id).then(setEdits);
  }, [trip.id]);

  const save = async () => {
    const odometerStart = Number(odometerStartText) || trip.odometerStart;
    const odometerEnd = Number(odometerEndText) || trip.odometerEnd;
    const odometerKm = odometerEnd - odometerStart;
    await setTripChanges(trip, {
      kind,
      purpose: kind === 'work' ? purpose || STRINGS.defaultPurpose : '',
      odometerStart,
      odometerEnd,
      distanceKm: odometerKm > 0 && (odometerStart !== Math.round(trip.odometerStart) || odometerEnd !== Math.round(trip.odometerEnd)) ? odometerKm : trip.distanceKm,
    });
    onChanged();
    onClose();
  };

  const remove = () =>
    Alert.alert(STRINGS.delete, 'Поездка исчезнет из журнала. Запись об удалении останется в истории.', [
      { text: STRINGS.cancel, style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: () =>
          void removeTrip(trip.id).then(() => {
            onChanged();
            onClose();
          }),
      },
    ]);

  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={sheetStyles.screen}>
        <ScrollView contentContainerStyle={sheetStyles.content} keyboardShouldPersistTaps="handled">
          <View style={sheetStyles.header}>
            <Pressable accessibilityRole="button" onPress={onClose} hitSlop={12}>
              <Text style={sheetStyles.link}>{STRINGS.cancel}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => void save()} hitSlop={12}>
              <Text style={[sheetStyles.link, sheetStyles.linkStrong]}>{STRINGS.done}</Text>
            </Pressable>
          </View>
          <View style={sheetStyles.titleRow}>
            <Text style={sheetStyles.title} numberOfLines={2}>{`${trip.startLabel || '…'} → ${trip.endLabel || '…'}`}</Text>
            <Text style={sheetStyles.km}>{`${getKmText(trip.distanceKm)} км`}</Text>
          </View>
          <View>
            <Row label={STRINGS.date} value={`${getFullDateText(trip.startedAt)}, ${getTimeText(trip.startedAt)}-${getTimeText(trip.endedAt)}`} />
            <Row label={STRINGS.compensation} value={kind === 'work' ? `${getEuroText(Math.round(trip.distanceKm * ratePerKm * 100) / 100)} €` : '-'} />
          </View>
          <Text style={sheetStyles.label}>{STRINGS.kind}</Text>
          <View style={sheetStyles.chips}>
            <Chip label={STRINGS.work} isSelected={kind === 'work'} onPress={() => setKind('work')} />
            <Chip label={STRINGS.personal} isSelected={kind === 'personal'} onPress={() => setKind('personal')} />
          </View>
          {kind === 'work' ? (
            <>
              <Text style={sheetStyles.label}>{STRINGS.purpose}</Text>
              <View style={sheetStyles.chips}>
                {PURPOSES.map((option) => (
                  <Chip key={option} label={option} isSelected={purpose === option} onPress={() => setPurpose(option)} />
                ))}
              </View>
            </>
          ) : null}
          <View style={sheetStyles.odometers}>
            <View style={sheetStyles.odometerCell}>
              <Field label="Одометр начало" value={odometerStartText} onChangeText={setOdometerStartText} keyboardType="number-pad" />
            </View>
            <View style={sheetStyles.odometerCell}>
              <Field label="Одометр конец" value={odometerEndText} onChangeText={setOdometerEndText} keyboardType="number-pad" />
            </View>
          </View>
          <Text style={sheetStyles.label}>{STRINGS.edits}</Text>
          {edits.map((edit) => (
            <Text key={edit.id} style={sheetStyles.edit}>
              {getEditText(edit)}
            </Text>
          ))}
          <View style={sheetStyles.deleteBlock}>
            <Button title={STRINGS.delete} variant="outline" onPress={remove} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const sheetStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 22, gap: 14, paddingBottom: 48 },
  header: { flexDirection: 'row', justifyContent: 'space-between' },
  link: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.muted },
  linkStrong: { fontFamily: FONTS.semibold, color: COLORS.ink },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 },
  title: { flex: 1, fontFamily: FONTS.medium, fontSize: 22, color: COLORS.ink },
  km: { fontFamily: FONTS.serif, fontSize: 34, color: COLORS.ink },
  label: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted, marginTop: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  odometers: { flexDirection: 'row', gap: 16 },
  odometerCell: { flex: 1 },
  edit: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 20, color: COLORS.muted },
  deleteBlock: { marginTop: 12 },
});
