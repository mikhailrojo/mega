import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { Field, Muted } from '../components/ui';
import { getOdometer, setOdometer, setProfile, type Profile } from '../storage/profile';
import { STRINGS } from '../strings';
import { COLORS, FONTS } from '../theme';
import { setTrackingStarted, setTrackingStopped } from '../tracking/tracking';

type SettingsSheetProps = {
  isVisible: boolean;
  profile: Profile;
  onClose: () => void;
  onChanged: () => void;
};

export const SettingsSheet = ({ isVisible, profile, onClose, onChanged }: SettingsSheetProps) =>
  isVisible ? <SettingsContent profile={profile} onClose={onClose} onChanged={onChanged} /> : null;

const SettingsContent = ({ profile, onClose, onChanged }: Omit<SettingsSheetProps, 'isVisible'>) => {
  const [draft, setDraft] = useState<Profile>(profile);
  const [odometerText, setOdometerText] = useState('');

  useEffect(() => {
    void getOdometer().then((odometer) => setOdometerText(String(Math.round(odometer))));
  }, []);

  const setField = (field: keyof Profile) => (value: string) => setDraft((current) => ({ ...current, [field]: value }));

  const save = async () => {
    const ratePerKm = Math.min(0.5, Math.max(0, Number(String(draft.ratePerKm).replace(',', '.')) || 0.5));
    await setProfile({ ...draft, ratePerKm });
    await setOdometer(Number(odometerText) || 0);
    if (draft.mode === 'auto') {
      await setTrackingStarted();
    } else {
      await setTrackingStopped();
    }
    onChanged();
    onClose();
  };

  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={settingsStyles.screen}>
        <ScrollView contentContainerStyle={settingsStyles.content} keyboardShouldPersistTaps="handled">
          <View style={settingsStyles.header}>
            <Pressable accessibilityRole="button" onPress={onClose} hitSlop={12}>
              <Text style={settingsStyles.link}>{STRINGS.cancel}</Text>
            </Pressable>
            <Text style={settingsStyles.title}>{STRINGS.settings}</Text>
            <Pressable accessibilityRole="button" onPress={() => void save()} hitSlop={12}>
              <Text style={[settingsStyles.link, settingsStyles.linkStrong]}>{STRINGS.done}</Text>
            </Pressable>
          </View>
          <View style={settingsStyles.switchRow}>
            <View style={settingsStyles.switchText}>
              <Text style={settingsStyles.switchTitle}>Автоопределение поездок</Text>
              <Muted>Поездки записываются сами, даже когда приложение закрыто</Muted>
            </View>
            <Switch
              accessibilityLabel="Автоопределение поездок"
              value={draft.mode === 'auto'}
              onValueChange={(isOn) => setDraft((current) => ({ ...current, mode: isOn ? 'auto' : 'manual' }))}
              trackColor={{ true: COLORS.green, false: COLORS.line }}
            />
          </View>
          <Field label="Одометр сейчас, км" value={odometerText} onChangeText={setOdometerText} keyboardType="number-pad" hint="Сверь с приборной панелью. Новые поездки продолжат отсюда." />
          <Field label="Водитель" value={draft.driverName} onChangeText={setField('driverName')} autoCapitalize="words" />
          <Field label="Номер машины" value={draft.carPlate} onChangeText={setField('carPlate')} autoCapitalize="characters" />
          <Field label="Модель" value={draft.carModel} onChangeText={setField('carModel')} />
          <Field label="Фирма-плательщик" value={draft.companyName} onChangeText={setField('companyName')} />
          <Field label="Регистрационный код" value={draft.companyRegCode} onChangeText={setField('companyRegCode')} keyboardType="number-pad" />
          <Field label="Ставка, €/км" value={String(draft.ratePerKm)} onChangeText={setField('ratePerKm')} keyboardType="decimal-pad" hint="Максимум без налога - 0,50 €/км" />
          <Field label="Email бухгалтера" value={draft.accountantEmail} onChangeText={setField('accountantEmail')} keyboardType="email-address" autoCapitalize="none" />
          <Muted>Данные хранятся только на этом телефоне. История правок поездок не удаляется - на случай проверки EMTA.</Muted>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const settingsStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 22, gap: 18, paddingBottom: 48 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontFamily: FONTS.medium, fontSize: 17, color: COLORS.ink },
  link: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.muted },
  linkStrong: { fontFamily: FONTS.semibold, color: COLORS.ink },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  switchText: { flex: 1, gap: 2 },
  switchTitle: { fontFamily: FONTS.medium, fontSize: 16, color: COLORS.ink },
});
