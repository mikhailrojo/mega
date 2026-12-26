import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getCompanySuggestions, type CompanySuggestion } from '../api/companies';
import { BigNumberInput, Button, Field, Muted, Title } from '../components/ui';
import { getResolvedLanguage } from '../i18n/language';
import { LANGUAGES, type Language } from '../i18n/strings';
import { useStrings } from '../i18n/strings-context';
import { getIsNotificationGranted } from '../notifications/notifications';
import { setOdometer, setProfile, type Profile, type TrackingMode } from '../storage/profile';
import { COLORS, FONTS } from '../theme';
import { getIsLocationGranted, setTrackingStarted } from '../tracking/tracking';

type OnboardingScreenProps = {
  profile: Profile;
  odometer: number;
  onDone: () => void;
  onLanguageChanged: () => void;
};

const STEPS_COUNT = 5;
const SEARCH_DELAY_MS = 350;
const PERMISSIONS_STEP = STEPS_COUNT - 1;

const StepDots = ({ step }: { step: number }) => (
  <View style={screenStyles.dots}>
    {Array.from({ length: STEPS_COUNT }, (_, index) => (
      <View key={index} style={[screenStyles.dot, { backgroundColor: index <= step ? COLORS.ink : COLORS.line }]} />
    ))}
  </View>
);

export const OnboardingScreen = ({ profile: initialProfile, odometer, onDone, onLanguageChanged }: OnboardingScreenProps) => {
  const strings = useStrings();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [profile, setProfileDraft] = useState<Profile>(initialProfile);
  const [odometerText, setOdometerText] = useState(odometer > 0 ? String(Math.round(odometer)) : '');
  const [companyQuery, setCompanyQuery] = useState(initialProfile.companyName);
  const [suggestions, setSuggestions] = useState<CompanySuggestion[]>([]);
  const [isFinishing, setIsFinishing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      void getCompanySuggestions(companyQuery).then(setSuggestions);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [companyQuery]);

  const modes: { mode: TrackingMode; title: string; text: string }[] = [
    { mode: 'auto', title: strings.modeAutoTitle, text: strings.modeAutoText },
    { mode: 'manual', title: strings.modeManualTitle, text: strings.modeManualText },
  ];

  const setField = (field: keyof Profile) => (value: string) => setProfileDraft((current) => ({ ...current, [field]: value }));

  const pickCompany = (company: CompanySuggestion) => {
    setProfileDraft((current) => ({ ...current, companyName: company.name, companyRegCode: company.regCode }));
    setCompanyQuery(company.name);
    setSuggestions([]);
  };

  const pickLanguage = async (language: Language) => {
    const nextProfile = { ...profile, language };
    setProfileDraft(nextProfile);
    await setProfile({ ...nextProfile, isOnboarded: false });
    onLanguageChanged();
  };

  const activeLanguage = getResolvedLanguage(profile.language);

  const save = async (shouldAskPermissions: boolean) => {
    setIsFinishing(true);
    const finalProfile: Profile = { ...profile, isOnboarded: true };
    await setProfile(finalProfile);
    if (odometerText !== '') {
      await setOdometer(Number(odometerText));
    }
    if (shouldAskPermissions) {
      await getIsNotificationGranted();
      if ((await getIsLocationGranted()) && finalProfile.mode === 'auto') {
        await setTrackingStarted();
      }
    }
    onDone();
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={[screenStyles.screen, { paddingTop: insets.top + 16 }]}>
      <ScrollView contentContainerStyle={screenStyles.content} keyboardShouldPersistTaps="handled">
        <View style={screenStyles.topRow}>
          {step > 0 ? (
            <Pressable accessibilityRole="button" onPress={() => setStep(step - 1)} hitSlop={12} style={screenStyles.back}>
              <Text style={screenStyles.backText}>{`‹ ${strings.back}`}</Text>
            </Pressable>
          ) : (
            <View style={screenStyles.back} />
          )}
          <View style={screenStyles.languages}>
            {LANGUAGES.map((language) => (
              <Pressable
                key={language}
                accessibilityRole="button"
                accessibilityState={{ selected: activeLanguage === language }}
                onPress={() => void pickLanguage(language)}
                style={[screenStyles.languagePill, activeLanguage === language ? screenStyles.languagePillActive : null]}
              >
                <Text style={[screenStyles.languageText, activeLanguage === language ? screenStyles.languageTextActive : null]}>{language.toUpperCase()}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <StepDots step={step} />
        {step === 0 ? (
          <View style={screenStyles.block}>
            <Text style={screenStyles.hero}>{strings.welcomeTitle}</Text>
            <Muted>{strings.welcomeText}</Muted>
          </View>
        ) : null}
        {step === 1 ? (
          <View style={screenStyles.block}>
            <Title>{strings.howTitle}</Title>
            {strings.howSteps.map((howStep, index) => (
              <View key={howStep.title} style={screenStyles.howRow}>
                <Text style={screenStyles.howNumber}>{index + 1}</Text>
                <View style={screenStyles.howText}>
                  <Text style={screenStyles.howTitle}>{howStep.title}</Text>
                  <Muted>{howStep.text}</Muted>
                </View>
              </View>
            ))}
            <View style={screenStyles.note}>
              <Muted>{strings.lawNote}</Muted>
            </View>
          </View>
        ) : null}
        {step === 2 ? (
          <View style={screenStyles.block}>
            <Title>{strings.carTitle}</Title>
            <Field label={strings.carPlate} value={profile.carPlate} onChangeText={setField('carPlate')} placeholder="123 ABC" autoCapitalize="characters" />
            <Field label={strings.carModel} value={profile.carModel} onChangeText={setField('carModel')} placeholder="Toyota Corolla" />
            <BigNumberInput label={strings.odometerNowKm} value={odometerText} onChangeText={setOdometerText} />
          </View>
        ) : null}
        {step === 3 ? (
          <View style={screenStyles.block}>
            <Title>{strings.payerTitle}</Title>
            <Field label={strings.driver} value={profile.driverName} onChangeText={setField('driverName')} placeholder={strings.driverPlaceholder} autoCapitalize="words" />
            <Field
              label={strings.company}
              value={companyQuery}
              onChangeText={(value) => {
                setCompanyQuery(value);
                setProfileDraft((current) => ({ ...current, companyName: value, companyRegCode: '' }));
              }}
              placeholder={strings.companyPlaceholder}
              hint={profile.companyRegCode ? strings.getRegCode(profile.companyRegCode) : strings.companySearchHint}
            />
            {suggestions.map((company) => (
              <Pressable key={company.regCode} accessibilityRole="button" onPress={() => pickCompany(company)} style={screenStyles.suggestion}>
                <Text style={screenStyles.suggestionName}>{company.name}</Text>
                <Text style={screenStyles.suggestionMeta} numberOfLines={1}>{`${company.regCode} · ${company.address}`}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
        {step === PERMISSIONS_STEP ? (
          <View style={screenStyles.block}>
            <Title>{strings.modeTitle}</Title>
            {modes.map((modeOption) => (
              <Pressable
                key={modeOption.mode}
                accessibilityRole="radio"
                accessibilityState={{ selected: profile.mode === modeOption.mode }}
                onPress={() => setProfileDraft((current) => ({ ...current, mode: modeOption.mode }))}
                style={[screenStyles.mode, profile.mode === modeOption.mode ? screenStyles.modeSelected : null]}
              >
                <Text style={screenStyles.howTitle}>{modeOption.title}</Text>
                <Muted>{modeOption.text}</Muted>
              </Pressable>
            ))}
            <Muted>{strings.permissionsNote}</Muted>
          </View>
        ) : null}
      </ScrollView>
      <View style={[screenStyles.footer, { paddingBottom: insets.bottom + 12 }]}>
        {step < PERMISSIONS_STEP ? (
          <Button title={step === 0 ? strings.start : strings.next} onPress={() => setStep(step + 1)} />
        ) : (
          <Button title={strings.allow} onPress={() => void save(true)} isDisabled={isFinishing} />
        )}
        <Button title={strings.fillLater} variant="text" onPress={() => void save(false)} isDisabled={isFinishing} />
      </View>
    </KeyboardAvoidingView>
  );
};

const screenStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 22, gap: 24, paddingBottom: 24 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 36 },
  back: { minWidth: 80, paddingVertical: 6 },
  backText: { fontFamily: FONTS.medium, fontSize: 16, color: COLORS.ink },
  languages: { flexDirection: 'row', gap: 4, backgroundColor: '#F1F2EE', borderRadius: 18, padding: 3 },
  languagePill: { minWidth: 44, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  languagePillActive: { backgroundColor: COLORS.ink },
  languageText: { fontFamily: FONTS.semibold, fontSize: 13, color: COLORS.muted },
  languageTextActive: { color: COLORS.background },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { flex: 1, height: 4, borderRadius: 2 },
  block: { gap: 18 },
  hero: { fontFamily: FONTS.number, fontSize: 48, lineHeight: 54, letterSpacing: -1.5, color: COLORS.ink, marginTop: 56 },
  howRow: { flexDirection: 'row', gap: 16 },
  howNumber: { fontFamily: FONTS.number, fontSize: 36, lineHeight: 42, width: 30, color: COLORS.green },
  howText: { flex: 1, gap: 4 },
  howTitle: { fontFamily: FONTS.medium, fontSize: 18, color: COLORS.ink },
  note: { borderRadius: 14, backgroundColor: '#F1F2EE', padding: 14 },
  suggestion: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.softLine },
  suggestionName: { fontFamily: FONTS.medium, fontSize: 16, color: COLORS.ink },
  suggestionMeta: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  mode: { borderWidth: 1, borderColor: COLORS.line, borderRadius: 18, padding: 18, gap: 6, backgroundColor: COLORS.card },
  modeSelected: { borderWidth: 2, borderColor: COLORS.ink },
  footer: { paddingHorizontal: 22, paddingTop: 8, gap: 4 },
});
