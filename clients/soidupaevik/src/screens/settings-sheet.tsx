import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { getCompanySuggestions, type CompanySuggestion } from '../api/companies';
import { Button, Chip, Field, Muted } from '../components/ui';
import { LANGUAGE_NAMES, type LanguageSetting } from '../i18n/strings';
import { useStrings } from '../i18n/strings-context';
import { getOdometer, setOdometer, setProfile, type Profile } from '../storage/profile';
import { COLORS, FONTS } from '../theme';
import { getIsLocationGranted, setTrackingStarted, setTrackingStopped } from '../tracking/tracking';

type SettingsSheetProps = {
  isVisible: boolean;
  profile: Profile;
  onClose: () => void;
  onChanged: () => void;
};

const LANGUAGE_SETTINGS: LanguageSetting[] = ['auto', 'ru', 'et', 'en'];
const MAX_RATE = 0.5;
const SEARCH_DELAY_MS = 350;

export const SettingsSheet = ({ isVisible, profile, onClose, onChanged }: SettingsSheetProps) =>
  isVisible ? <SettingsContent profile={profile} onClose={onClose} onChanged={onChanged} /> : null;

const SettingsContent = ({ profile, onClose, onChanged }: Omit<SettingsSheetProps, 'isVisible'>) => {
  const strings = useStrings();
  const [draft, setDraft] = useState<Profile>(profile);
  const [rateText, setRateText] = useState(String(profile.ratePerKm).replace('.', ','));
  const [odometerText, setOdometerText] = useState('');
  const [suggestions, setSuggestions] = useState<CompanySuggestion[]>([]);

  useEffect(() => {
    void getOdometer().then((odometer) => setOdometerText(odometer > 0 ? String(Math.round(odometer)) : ''));
  }, []);

  useEffect(() => {
    if (draft.companyRegCode !== '') {
      return undefined;
    }
    const timer = setTimeout(() => {
      void getCompanySuggestions(draft.companyName).then(setSuggestions);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [draft.companyName, draft.companyRegCode]);

  const setField = (field: keyof Profile) => (value: string) => setDraft((current) => ({ ...current, [field]: value }));

  const restartOnboarding = async () => {
    await setProfile({ ...profile, isOnboarded: false });
    onChanged();
    onClose();
  };

  const save = async () => {
    const ratePerKm = Math.min(MAX_RATE, Math.max(0, Number(rateText.replace(',', '.')) || MAX_RATE));
    const isAuto = draft.mode === 'auto' && (await getIsLocationGranted());
    await setProfile({ ...draft, ratePerKm, mode: isAuto ? 'auto' : draft.mode });
    if (odometerText !== '') {
      await setOdometer(Number(odometerText));
    }
    if (isAuto) {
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
              <Text style={settingsStyles.link}>{strings.cancel}</Text>
            </Pressable>
            <Text style={settingsStyles.title}>{strings.settings}</Text>
            <Pressable accessibilityRole="button" onPress={() => void save()} hitSlop={12}>
              <Text style={[settingsStyles.link, settingsStyles.linkStrong]}>{strings.done}</Text>
            </Pressable>
          </View>
          <View style={settingsStyles.switchRow}>
            <View style={settingsStyles.switchText}>
              <Text style={settingsStyles.switchTitle}>{strings.autoDetection}</Text>
              <Muted>{strings.autoDetectionText}</Muted>
            </View>
            <Switch
              accessibilityLabel={strings.autoDetection}
              value={draft.mode === 'auto'}
              onValueChange={(isOn) => setDraft((current) => ({ ...current, mode: isOn ? 'auto' : 'manual' }))}
              trackColor={{ true: COLORS.green, false: COLORS.line }}
            />
          </View>
          <View style={settingsStyles.group}>
            <Text style={settingsStyles.label}>{strings.language}</Text>
            <View style={settingsStyles.chips}>
              {LANGUAGE_SETTINGS.map((language) => (
                <Chip key={language} label={LANGUAGE_NAMES[language]} isSelected={draft.language === language} onPress={() => setDraft((current) => ({ ...current, language }))} />
              ))}
            </View>
          </View>
          <Field label={strings.odometerNowKm} value={odometerText} onChangeText={setOdometerText} keyboardType="number-pad" hint={strings.odometerSettingsHint} />
          <Field label={strings.driver} value={draft.driverName} onChangeText={setField('driverName')} autoCapitalize="words" />
          <Field label={strings.carPlate} value={draft.carPlate} onChangeText={setField('carPlate')} autoCapitalize="characters" />
          <Field label={strings.carModel} value={draft.carModel} onChangeText={setField('carModel')} />
          <Field
            label={strings.company}
            value={draft.companyName}
            onChangeText={(value) => setDraft((current) => ({ ...current, companyName: value, companyRegCode: '' }))}
            hint={draft.companyRegCode ? strings.getRegCode(draft.companyRegCode) : strings.companySearchHint}
          />
          {suggestions.map((company) => (
            <Pressable
              key={company.regCode}
              accessibilityRole="button"
              onPress={() => {
                setDraft((current) => ({ ...current, companyName: company.name, companyRegCode: company.regCode }));
                setSuggestions([]);
              }}
              style={settingsStyles.suggestion}
            >
              <Text style={settingsStyles.switchTitle}>{company.name}</Text>
              <Text style={settingsStyles.label} numberOfLines={1}>{`${company.regCode} · ${company.address}`}</Text>
            </Pressable>
          ))}
          <Field label={strings.rate} value={rateText} onChangeText={setRateText} keyboardType="decimal-pad" hint={strings.rateHint} />
          <Field
            label={`${strings.accountantEmail} (${strings.optional})`}
            value={draft.accountantEmail}
            onChangeText={setField('accountantEmail')}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Muted>{strings.privacyNote}</Muted>
          <Button title={strings.restartOnboarding} variant="outline" onPress={() => void restartOnboarding()} />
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
  group: { gap: 8 },
  label: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  suggestion: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.softLine },
});
