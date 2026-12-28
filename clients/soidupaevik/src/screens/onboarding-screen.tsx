import { useEffect, useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { CountryFlag } from '../components/country-flag';
import { Button, Muted, Title } from '../components/ui';
import { getResolvedLanguage } from '../i18n/language';
import { LANGUAGES, type Language } from '../i18n/strings';
import { useStrings } from '../i18n/strings-context';
import { setProfile, type Profile } from '../storage/profile';
import { ANALYTICS_EVENTS, track } from '../analytics/track';
import { COUNTRIES, getRateAt, type Country } from '../country/country';
import { DEFAULT_PLAN, PLAN_PRICES_EUR, PRIVACY_URL, TERMS_URL, type Plan } from '../subscription/plans';
import { getIsEntitled, type Entitlement } from '../subscription/entitlement';
import { getRestoredEntitlement, setPlanRequested, setPurchaseListeners, type StoreOffers } from '../subscription/store';
import { setTrialStarted } from '../subscription/trial-store';
import { getPreloadedOffers } from '../subscription/offers-cache';
import { usePlanOffers } from '../subscription/use-plan-offers';
import { getChosenPlan } from '../subscription/visible-plans';
import { COLORS, FONTS } from '../theme';

type OnboardingScreenProps = {
  profile: Profile;
  trialDays: number;
  onDone: () => void;
  onLanguageChanged: () => void;
};

type Step = 'welcome' | 'how' | 'paywall';

const INTRO_STEPS: Step[] = ['welcome', 'how'];
const ANDROID_PLATFORM = 'android';

export type PaywallMode = 'onboarding' | 'closable' | 'locked';

type PaywallScreenProps = {
  mode: PaywallMode;
  trialDays: number;
  onEntitled: (plan: Plan) => void;
  onTrial?: () => void;
  onClose?: () => void;
};

export const PaywallScreen = ({ mode, trialDays, onEntitled, onTrial, onClose }: PaywallScreenProps) => {
  const strings = useStrings();
  const insets = useSafeAreaInsets();
  const [chosenPlan, setChosenPlan] = useState<Plan>(DEFAULT_PLAN);
  const { offers, visiblePlans, isReady, setOffers } = usePlanOffers();
  const [isBusy, setIsBusy] = useState(false);
  const [isNothingRestored, setIsNothingRestored] = useState(false);

  useEffect(() => {
    track(ANALYTICS_EVENTS.paywallShown, { mode });
  }, [mode]);

  useEffect(
    () =>
      setPurchaseListeners(
        (entitlement) => {
          setIsBusy(false);
          if (getIsEntitled(entitlement, Date.now()) && entitlement.plan !== null) {
            track(ANALYTICS_EVENTS.purchaseDone, { plan: entitlement.plan });
            onEntitled(entitlement.plan);
          }
        },
        () => setIsBusy(false),
      ),
    [onEntitled],
  );

  const plan = getChosenPlan(visiblePlans, chosenPlan);

  const getPlanPrice = (planOption: Plan, planOffers: StoreOffers): string => {
    const offer = planOffers[planOption];
    return offer === undefined || offer.euroAmount !== null ? strings.formatPrice(offer?.euroAmount ?? PLAN_PRICES_EUR[planOption]) : offer.price;
  };

  const buy = async () => {
    setIsBusy(true);
    const currentOffers = await getPreloadedOffers();
    if (getPlanPrice(plan, currentOffers) !== getPlanPrice(plan, offers)) {
      setOffers(currentOffers);
      setIsBusy(false);
      return;
    }
    track(ANALYTICS_EVENTS.purchaseStarted, { plan });
    await setPlanRequested(plan, currentOffers).catch(() => setIsBusy(false));
  };

  const restore = async () => {
    setIsBusy(true);
    const entitlement: Entitlement = await getRestoredEntitlement();
    setIsBusy(false);
    if (getIsEntitled(entitlement, Date.now()) && entitlement.plan !== null) {
      onEntitled(entitlement.plan);
      return;
    }
    setIsNothingRestored(true);
  };

  const yearPrice = getPlanPrice('year', offers);
  const monthPrice = getPlanPrice('month', offers);
  const lifetimePrice = getPlanPrice('lifetime', offers);
  const planTexts: Record<Plan, { title: string; price: string; badge: string }> = {
    year: { title: strings.planYear, price: strings.getPlanYearPrice(yearPrice), badge: strings.planYearBadge },
    month: { title: strings.planMonth, price: strings.getPlanMonthPrice(monthPrice), badge: '' },
    lifetime: { title: strings.planLifetime, price: strings.getPlanLifetimePrice(lifetimePrice), badge: '' },
  };
  const plans = visiblePlans.map((planOption) => ({ plan: planOption, ...planTexts[planOption] }));
  const isLocked = mode === 'locked';
  const title = isLocked ? strings.payLockedTitle : strings.getPayTitle(trialDays);
  const text = isLocked ? strings.payLockedText : strings.payText;
  const isSubscriptionShown = visiblePlans.includes('year') || visiblePlans.includes('month');
  return (
    <View style={[payStyles.screen, { paddingTop: insets.top + 12 }]}>
      <StatusBar style="light" />
      {mode !== 'locked' && onClose !== undefined ? (
        <Pressable accessibilityRole="button" accessibilityLabel={strings.close} onPress={onClose} style={payStyles.close}>
          <Text style={payStyles.closeText}>×</Text>
        </Pressable>
      ) : (
        <View style={payStyles.closeSpace} />
      )}
      <ScrollView contentContainerStyle={payStyles.content}>
        <Text style={payStyles.title}>{title}</Text>
        <Text style={payStyles.muted}>{text}</Text>
        <View style={payStyles.steps}>
          {strings.payChecks.map((check, index) => (
            <View key={check}>
              {index > 0 ? <View style={payStyles.stepLine} /> : null}
              <View style={payStyles.step}>
                <View style={payStyles.stepCircle}>
                  <Text style={payStyles.stepNumber}>{index + 1}</Text>
                </View>
                <Text style={payStyles.checkText}>{check}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
      <View style={[payStyles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <View style={[payStyles.plans, isReady ? null : payStyles.hidden]}>
          {plans.map((planOption) => (
            <Pressable
              key={planOption.plan}
              accessibilityRole="radio"
              accessibilityState={{ selected: plan === planOption.plan }}
              onPress={() => setChosenPlan(planOption.plan)}
              style={[payStyles.plan, plan === planOption.plan ? payStyles.planSelected : null]}
            >
              <View>
                <Text style={payStyles.planTitle}>{planOption.title}</Text>
                <Text style={payStyles.muted}>{planOption.price}</Text>
              </View>
              {planOption.badge ? <Text style={payStyles.badge}>{planOption.badge}</Text> : null}
            </Pressable>
          ))}
        </View>
        <Button title={strings.payBuy} variant={mode === 'onboarding' ? 'outline' : 'accent'} onPress={() => void buy()} isDisabled={isBusy || !isReady} />
        {mode === 'onboarding' && onTrial !== undefined ? <Button title={strings.getTrialButton(trialDays)} variant="accent" onPress={onTrial} isDisabled={isBusy} /> : null}
        {isNothingRestored ? <Text style={payStyles.note}>{strings.restoreNothing}</Text> : null}
        {isSubscriptionShown ? (
          <Text style={[payStyles.note, isReady ? null : payStyles.hidden]}>{`${strings.getPayTerms(yearPrice, monthPrice)} ${Platform.OS === ANDROID_PLATFORM ? strings.payCancelAndroid : strings.payCancelIos}`}</Text>
        ) : null}
        <View style={payStyles.links}>
          <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(TERMS_URL)} hitSlop={8}>
            <Text style={payStyles.link}>{strings.payTermsLink}</Text>
          </Pressable>
          <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(PRIVACY_URL)} hitSlop={8}>
            <Text style={payStyles.link}>{strings.payPrivacyLink}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => void restore()} hitSlop={8} disabled={isBusy}>
            <Text style={payStyles.link}>{strings.payRestore}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export const OnboardingScreen = ({ profile, trialDays, onDone, onLanguageChanged }: OnboardingScreenProps) => {
  const strings = useStrings();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<Step>('welcome');
  const [openedAt] = useState(() => Date.now());
  const activeLanguage = getResolvedLanguage(profile.language);

  const pickLanguage = async (language: Language) => {
    await setProfile({ ...profile, language, isOnboarded: false });
    track(ANALYTICS_EVENTS.languageChanged, { language });
    onLanguageChanged();
  };

  const pickCountry = async (country: Country) => {
    await setProfile({ ...profile, country, customRates: [], isOnboarded: false });
    track(ANALYTICS_EVENTS.countryChanged, { country });
    onLanguageChanged();
  };

  const finish = async (choice: 'trial' | Plan) => {
    track(ANALYTICS_EVENTS.onboardingDone, { plan: choice, closed: choice === 'trial', country: profile.country });
    await setTrialStarted(Date.now());
    await setProfile({ ...profile, isOnboarded: true });
    onDone();
  };

  if (step === 'paywall') {
    return <PaywallScreen mode="onboarding" trialDays={trialDays} onEntitled={(plan) => void finish(plan)} onTrial={() => void finish('trial')} onClose={() => void finish('trial')} />;
  }

  const stepIndex = INTRO_STEPS.indexOf(step);

  return (
    <View style={[screenStyles.screen, { paddingTop: insets.top + 16 }]}>
      <View style={screenStyles.topRow}>
        {step === 'how' ? (
          <Pressable accessibilityRole="button" onPress={() => setStep('welcome')} hitSlop={12} style={screenStyles.back}>
            <Text style={screenStyles.backText}>{`‹ ${strings.back}`}</Text>
          </Pressable>
        ) : (
          <View style={screenStyles.languages}>
            {COUNTRIES.map((country) => (
              <Pressable
                key={country}
                accessibilityRole="button"
                accessibilityLabel={strings.countryNames[country]}
                accessibilityState={{ selected: profile.country === country }}
                onPress={() => void pickCountry(country)}
                style={[screenStyles.languagePill, profile.country === country ? screenStyles.languagePillActive : null]}
              >
                <View style={screenStyles.countryContent}>
                  <CountryFlag country={country} />
                  <Text style={[screenStyles.languageText, profile.country === country ? screenStyles.languageTextActive : null]}>{country.toUpperCase()}</Text>
                </View>
              </Pressable>
            ))}
          </View>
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
      <View style={screenStyles.dots}>
        {INTRO_STEPS.map((dotStep, index) => (
          <View key={dotStep} style={[screenStyles.dot, { backgroundColor: index <= stepIndex ? COLORS.ground : COLORS.line }]} />
        ))}
      </View>
      <ScrollView contentContainerStyle={screenStyles.content}>
        {step === 'welcome' ? (
          <View style={screenStyles.block}>
            <Text style={screenStyles.hero}>{strings.getWelcomeTitle(strings.formatPrice(getRateAt(profile, openedAt)))}</Text>
            <Muted>{strings.welcomeText}</Muted>
          </View>
        ) : (
          <View style={screenStyles.block}>
            <Title>{strings.howTitle}</Title>
            <View style={screenStyles.steps}>
              {strings.howSteps.map((howStep, index) => (
                <View key={howStep.title} style={screenStyles.step}>
                  {index < strings.howSteps.length - 1 ? <View style={screenStyles.stepLine} /> : null}
                  <View style={screenStyles.stepCircle}>
                    <Text style={screenStyles.stepNumber}>{index + 1}</Text>
                  </View>
                  <View style={screenStyles.stepText}>
                    <Text style={screenStyles.stepTitle}>{howStep.title}</Text>
                    <Muted>{howStep.text}</Muted>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
      <View style={[screenStyles.footer, { paddingBottom: insets.bottom + 12 }]}>
        {step === 'how' && Platform.OS !== ANDROID_PLATFORM ? <Text style={screenStyles.footnote}>{strings.howAutostart}</Text> : null}
        <Button title={strings.next} onPress={() => setStep(step === 'welcome' ? 'how' : 'paywall')} />
      </View>
    </View>
  );
};

const screenStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 36, paddingHorizontal: 22 },
  back: { minWidth: 80, paddingVertical: 6 },
  backText: { fontFamily: FONTS.medium, fontSize: 16, color: COLORS.ink },
  languages: { flexDirection: 'row', gap: 4, backgroundColor: COLORS.chip, borderRadius: 18, padding: 3 },
  languagePill: { minWidth: 38, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  languagePillActive: { backgroundColor: COLORS.ground },
  languageText: { fontFamily: FONTS.semibold, fontSize: 13, color: COLORS.muted },
  countryContent: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  languageTextActive: { color: COLORS.groundInk },
  dots: { flexDirection: 'row', gap: 6, paddingHorizontal: 22, marginTop: 20 },
  dot: { flex: 1, height: 4, borderRadius: 2 },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 22, paddingVertical: 24 },
  block: { gap: 18 },
  hero: { fontFamily: FONTS.number, fontSize: 42, lineHeight: 48, letterSpacing: -1.4, color: COLORS.ink },
  steps: { paddingTop: 6 },
  stepLine: { position: 'absolute', left: 15, top: 32, bottom: 0, width: 2, backgroundColor: COLORS.accentSoft },
  step: { flexDirection: 'row', gap: 14, paddingBottom: 24 },
  stepCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.accentSoft, alignItems: 'center', justifyContent: 'center' },
  stepNumber: { fontFamily: FONTS.semibold, fontSize: 15, color: COLORS.ground },
  stepText: { flex: 1, gap: 2, paddingTop: 4 },
  stepTitle: { fontFamily: FONTS.semibold, fontSize: 17, color: COLORS.ink },
  footer: { paddingHorizontal: 22, paddingTop: 8, gap: 12 },
  footnote: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted, textAlign: 'center' },
});

const payStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.ground },
  closeSpace: { height: 36 },
  close: { alignSelf: 'flex-end', marginRight: 18, width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.groundOverlay, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontFamily: FONTS.regular, fontSize: 20, lineHeight: 22, color: COLORS.groundInk },
  content: { paddingHorizontal: 22, paddingTop: 24, gap: 14 },
  title: { fontFamily: FONTS.number, fontSize: 34, lineHeight: 40, letterSpacing: -1, color: COLORS.groundInk },
  muted: { fontFamily: FONTS.regular, fontSize: 15, lineHeight: 21, color: COLORS.groundMuted },
  steps: { marginTop: 8 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepCircle: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.accent, alignItems: 'center', justifyContent: 'center' },
  stepNumber: { fontFamily: FONTS.semibold, fontSize: 14, color: COLORS.accentInk },
  stepLine: { width: 2, height: 16, marginLeft: 13, backgroundColor: COLORS.groundLine },
  checkText: { flex: 1, fontFamily: FONTS.regular, fontSize: 16, lineHeight: 22, color: COLORS.groundInk },
  footer: { paddingHorizontal: 22, paddingTop: 8, gap: 10 },
  plans: { gap: 10 },
  hidden: { opacity: 0 },
  plan: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.groundLine, borderRadius: 16, padding: 14 },
  planSelected: { borderColor: COLORS.accent, backgroundColor: COLORS.accentGlass },
  planTitle: { fontFamily: FONTS.semibold, fontSize: 16, color: COLORS.groundInk },
  badge: { fontFamily: FONTS.semibold, fontSize: 12, color: COLORS.groundInk, backgroundColor: COLORS.accent, borderRadius: 7, paddingHorizontal: 7, paddingVertical: 2, overflow: 'hidden' },
  note: { fontFamily: FONTS.regular, fontSize: 12, lineHeight: 17, color: COLORS.groundFaint, textAlign: 'center' },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 18 },
  link: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.groundMuted, textDecorationLine: 'underline' },
});
