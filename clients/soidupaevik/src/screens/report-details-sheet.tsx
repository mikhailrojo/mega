import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SheetModal } from '../components/sheet-modal';
import { getCompanySuggestions, type CompanySuggestion } from '../api/companies';
import { Button, Field, Title } from '../components/ui';
import { useStrings } from '../i18n/strings-context';
import { setProfile, type Profile } from '../storage/profile';
import { COLORS, FONTS } from '../theme';

const SEARCH_DELAY_MS = 350;

export const getIsReportProfileMissing = (profile: Profile): boolean => profile.driverName === '' || profile.carPlate === '' || profile.companyName === '';

type ReportDetailsSheetProps = {
  profile: Profile | null;
  onClose: () => void;
  onSaved: (profile: Profile) => void;
};

export const ReportDetailsSheet = ({ profile, onClose, onSaved }: ReportDetailsSheetProps) =>
  profile === null ? null : <ReportDetailsContent profile={profile} onClose={onClose} onSaved={onSaved} />;

const ReportDetailsContent = ({ profile, onClose, onSaved }: Omit<ReportDetailsSheetProps, 'profile'> & { profile: Profile }) => {
  const strings = useStrings();
  const [draft, setDraft] = useState<Profile>(profile);
  const [suggestions, setSuggestions] = useState<CompanySuggestion[]>([]);

  useEffect(() => {
    if (draft.companyRegCode !== '') {
      return undefined;
    }
    const timer = setTimeout(() => {
      void getCompanySuggestions(draft.companyName).then(setSuggestions);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [draft.companyName, draft.companyRegCode]);

  const save = async () => {
    await setProfile(draft);
    onSaved(draft);
  };

  return (
    <SheetModal onClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={detailsStyles.screen}>
        <ScrollView contentContainerStyle={detailsStyles.content} keyboardShouldPersistTaps="handled">
          <Pressable accessibilityRole="button" onPress={onClose} hitSlop={12}>
            <Text style={detailsStyles.link}>{strings.cancel}</Text>
          </Pressable>
          <Title>{strings.reportDetailsTitle}</Title>
          <Field label={strings.driver} value={draft.driverName} onChangeText={(driverName) => setDraft((current) => ({ ...current, driverName }))} placeholder={strings.driverPlaceholder} autoCapitalize="words" />
          <Field
            label={strings.company}
            value={draft.companyName}
            onChangeText={(companyName) => setDraft((current) => ({ ...current, companyName, companyRegCode: '' }))}
            placeholder={strings.companyPlaceholder}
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
              style={detailsStyles.suggestion}
            >
              <Text style={detailsStyles.suggestionName}>{company.name}</Text>
              <Text style={detailsStyles.suggestionMeta} numberOfLines={1}>{`${company.regCode} · ${company.address}`}</Text>
            </Pressable>
          ))}
          <Field label={strings.carPlate} value={draft.carPlate} onChangeText={(carPlate) => setDraft((current) => ({ ...current, carPlate }))} placeholder="123 ABC" autoCapitalize="characters" />
        </ScrollView>
        <View style={detailsStyles.footer}>
          <Button title={strings.done} variant="accent" onPress={() => void save()} isDisabled={getIsReportProfileMissing(draft)} />
        </View>
      </KeyboardAvoidingView>
    </SheetModal>
  );
};

const detailsStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 22, gap: 18 },
  link: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.muted },
  suggestion: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.softLine },
  suggestionName: { fontFamily: FONTS.medium, fontSize: 16, color: COLORS.ink },
  suggestionMeta: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  footer: { paddingHorizontal: 22, paddingVertical: 16 },
});
