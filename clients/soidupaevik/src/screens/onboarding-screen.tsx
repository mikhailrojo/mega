import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getCompanySuggestions, type CompanySuggestion } from '../api/companies';
import { BigNumberInput, Button, Field, Muted, Title } from '../components/ui';
import { DEFAULT_RATE_EUR_PER_KM } from '../constants';
import { getIsNotificationGranted } from '../notifications/notifications';
import { EMPTY_PROFILE, setOdometer, setProfile, type Profile, type TrackingMode } from '../storage/profile';
import { STRINGS } from '../strings';
import { COLORS, FONTS } from '../theme';
import { getIsLocationGranted, setTrackingStarted } from '../tracking/tracking';

type OnboardingScreenProps = {
  onDone: () => void;
};

const STEPS_COUNT = 5;
const SEARCH_DELAY_MS = 350;

const HOW_STEPS = [
  { title: 'Едешь', text: 'Телефон сам замечает поездку и записывает километры.' },
  { title: 'Помечаешь', text: 'Один свайп: работа или личное.' },
  { title: 'Получаешь', text: 'В конце месяца журнал уходит бухгалтеру, выплата - без налога.' },
];

const MODES: { mode: TrackingMode; title: string; text: string }[] = [
  { mode: 'auto', title: 'Автоматически', text: 'Поездки записываются сами. Ты только помечаешь работу и личное.' },
  { mode: 'manual', title: 'Кнопкой', text: 'Нажимаешь «начать» перед рабочей поездкой и подтверждаешь одометр.' },
];

const StepDots = ({ step }: { step: number }) => (
  <View style={screenStyles.dots}>
    {Array.from({ length: STEPS_COUNT }, (_, index) => (
      <View key={index} style={[screenStyles.dot, { backgroundColor: index <= step ? COLORS.ink : COLORS.line }]} />
    ))}
  </View>
);

export const OnboardingScreen = ({ onDone }: OnboardingScreenProps) => {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [profile, setProfileDraft] = useState<Profile>(EMPTY_PROFILE);
  const [odometerText, setOdometerText] = useState('');
  const [companyQuery, setCompanyQuery] = useState('');
  const [suggestions, setSuggestions] = useState<CompanySuggestion[]>([]);
  const [isFinishing, setIsFinishing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      void getCompanySuggestions(companyQuery).then(setSuggestions);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [companyQuery]);

  const setField = (field: keyof Profile) => (value: string) => setProfileDraft((current) => ({ ...current, [field]: value }));

  const pickCompany = (company: CompanySuggestion) => {
    setProfileDraft((current) => ({ ...current, companyName: company.name, companyRegCode: company.regCode }));
    setCompanyQuery(company.name);
    setSuggestions([]);
  };

  const finish = async () => {
    setIsFinishing(true);
    const finalProfile: Profile = { ...profile, companyName: profile.companyName || companyQuery, ratePerKm: DEFAULT_RATE_EUR_PER_KM, isOnboarded: true };
    await setProfile(finalProfile);
    await setOdometer(Number(odometerText) || 0);
    await getIsNotificationGranted();
    if (await getIsLocationGranted()) {
      if (finalProfile.mode === 'auto') {
        await setTrackingStarted();
      }
    }
    onDone();
  };

  const canContinue = step !== 2 || (profile.carPlate.trim() !== '' && odometerText !== '');

  return (
    <KeyboardAvoidingView behavior="padding" style={[screenStyles.screen, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 12 }]}>
      <ScrollView contentContainerStyle={screenStyles.content} keyboardShouldPersistTaps="handled">
        <StepDots step={step} />
        {step === 0 ? (
          <View style={screenStyles.block}>
            <Text style={screenStyles.hero}>До 550 € в месяц без налога</Text>
            <Muted>Ездишь по работе на своей машине? Приложение ведёт sõidupäevik за тебя - фирма выплачивает компенсацию без налога.</Muted>
          </View>
        ) : null}
        {step === 1 ? (
          <View style={screenStyles.block}>
            <Title>Три шага, и журнал готов</Title>
            {HOW_STEPS.map((howStep, index) => (
              <View key={howStep.title} style={screenStyles.howRow}>
                <Text style={screenStyles.howNumber}>{index + 1}</Text>
                <View style={screenStyles.howText}>
                  <Text style={screenStyles.howTitle}>{howStep.title}</Text>
                  <Muted>{howStep.text}</Muted>
                </View>
              </View>
            ))}
            <View style={screenStyles.note}>
              <Muted>По закону: до 0,50 €/км и не больше 550 € в месяц. В журнале нужны дата, цель и одометр в начале и конце каждой поездки.</Muted>
            </View>
          </View>
        ) : null}
        {step === 2 ? (
          <View style={screenStyles.block}>
            <Title>Твоя машина</Title>
            <Field label="Номер" value={profile.carPlate} onChangeText={setField('carPlate')} placeholder="123 ABC" autoCapitalize="characters" />
            <Field label="Модель" value={profile.carModel} onChangeText={setField('carModel')} placeholder="Toyota Corolla" />
            <BigNumberInput label="Одометр сейчас, км" value={odometerText} onChangeText={setOdometerText} />
          </View>
        ) : null}
        {step === 3 ? (
          <View style={screenStyles.block}>
            <Title>Кто ездит и кто платит</Title>
            <Field label="Водитель" value={profile.driverName} onChangeText={setField('driverName')} placeholder="Имя Фамилия" autoCapitalize="words" />
            <Field
              label="Фирма, которая платит компенсацию"
              value={companyQuery}
              onChangeText={(value) => {
                setCompanyQuery(value);
                setProfileDraft((current) => ({ ...current, companyName: value, companyRegCode: '' }));
              }}
              placeholder="Название OÜ"
              hint={profile.companyRegCode ? `Регистрационный код ${profile.companyRegCode}` : 'Начни вводить - найдём в бизнес-регистре'}
            />
            {suggestions.map((company) => (
              <Pressable key={company.regCode} accessibilityRole="button" onPress={() => pickCompany(company)} style={screenStyles.suggestion}>
                <Text style={screenStyles.suggestionName}>{company.name}</Text>
                <Text style={screenStyles.suggestionMeta} numberOfLines={1}>{`${company.regCode} · ${company.address}`}</Text>
              </Pressable>
            ))}
            <Field
              label="Email бухгалтера"
              value={profile.accountantEmail}
              onChangeText={setField('accountantEmail')}
              placeholder="raamatupidaja@firma.ee"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
        ) : null}
        {step === 4 ? (
          <View style={screenStyles.block}>
            <Title>Как записывать поездки</Title>
            {MODES.map((modeOption) => (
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
            <Muted>Дальше iOS спросит разрешения: геолокацию выбери «Всегда» - иначе поездки не найдутся, пока приложение закрыто. Маршруты хранятся только на телефоне.</Muted>
          </View>
        ) : null}
      </ScrollView>
      <View style={screenStyles.footer}>
        {step < STEPS_COUNT - 1 ? (
          <Button title={step === 0 ? STRINGS.start : STRINGS.next} onPress={() => setStep(step + 1)} isDisabled={!canContinue} />
        ) : (
          <Button title={STRINGS.allow} onPress={() => void finish()} isDisabled={isFinishing} />
        )}
      </View>
    </KeyboardAvoidingView>
  );
};

const screenStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 22, gap: 24, paddingBottom: 24 },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { flex: 1, height: 4, borderRadius: 2 },
  block: { gap: 18 },
  hero: { fontFamily: FONTS.serif, fontSize: 56, lineHeight: 56, color: COLORS.ink, marginTop: 80 },
  howRow: { flexDirection: 'row', gap: 16 },
  howNumber: { fontFamily: FONTS.serif, fontSize: 44, lineHeight: 46, width: 34, color: COLORS.green },
  howText: { flex: 1, gap: 4 },
  howTitle: { fontFamily: FONTS.medium, fontSize: 18, color: COLORS.ink },
  note: { borderRadius: 14, backgroundColor: '#F1F2EE', padding: 14 },
  suggestion: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.softLine },
  suggestionName: { fontFamily: FONTS.medium, fontSize: 16, color: COLORS.ink },
  suggestionMeta: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  mode: { borderWidth: 1, borderColor: COLORS.line, borderRadius: 18, padding: 18, gap: 6, backgroundColor: COLORS.card },
  modeSelected: { borderWidth: 2, borderColor: COLORS.ink },
  footer: { paddingHorizontal: 22 },
});
