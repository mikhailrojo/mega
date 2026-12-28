import { useEffect, useState } from 'react';
import { Linking, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { nativeApplicationVersion, nativeBuildVersion } from 'expo-application';

import { CarModelField } from '../components/car-model-field';
import { SheetModal } from '../components/sheet-modal';
import { getCompanySuggestions, type CompanySuggestion } from '../api/companies';
import { Chip } from '../components/ui';
import { InputRow, SettingsGroup, SettingsRow } from '../components/settings-rows';
import { ANALYTICS_EVENTS, track } from '../analytics/track';
import { COUNTRIES, getEnteredRate, getOfficialRate, getRateAt, getRatesWithChange, MONTHLY_LIMITS_EUR, type Country } from '../country/country';
import { getFullDateText, getRateText } from '../format';
import { EMPTY_ENTITLEMENT, getIsEntitled, type Entitlement } from '../subscription/entitlement';
import type { Plan } from '../subscription/plans';
import { getRefreshedEntitlement, getStoredEntitlement, setSubscriptionsManaged } from '../subscription/store';
import { getResolvedLanguage, getStrings } from '../i18n/language';
import { LANGUAGE_NAMES, LANGUAGES, type LanguageSetting } from '../i18n/strings';
import { useStrings } from '../i18n/strings-context';
import { getOdometer, setOdometer, setProfile, type Profile } from '../storage/profile';
import { COLORS, FONTS } from '../theme';
import type { AccessLevel } from '../tracking/tracking';
import { getIsShortcutSupported, getLastShortcutRunAt } from '../../modules/shortcut-intents';
import { DiagnosticsSheet } from './diagnostics-sheet';
import { AutostartSheet } from './autostart-sheet';
import { FeedbackSheet } from './feedback-sheet';
import { PaywallScreen } from './onboarding-screen';
import { DEFAULT_TRIAL_DAYS, getTrialDaysLeft } from '../subscription/trial';
import { getStoredTrialDays, getTrialStartedAt } from '../subscription/trial-store';
import { KeyboardScreen } from '../components/keyboard-screen';
import { BackgroundLocationDisclosure } from '../components/background-location-disclosure';
import { AndroidRecordingRows } from './android-recording-rows';

type SettingsSheetProps = {
  isVisible: boolean;
  profile: Profile;
  accessLevel: AccessLevel;
  isNotificationGranted: boolean;
  onClose: () => void;
  onChanged: () => void;
  onRequestLocation: () => void;
  onRequestAlways: () => void;
  onRequestNotifications: () => void;
};

const LANGUAGE_SETTINGS: LanguageSetting[] = ['auto', ...LANGUAGES];
const SEARCH_DELAY_MS = 350;
const ANDROID_PLATFORM = 'android';

type CountryLanguageSheetProps = {
  country: Country;
  language: LanguageSetting;
  onCountryPicked: (country: Country) => void;
  onLanguagePicked: (language: LanguageSetting) => void;
  onClose: () => void;
};

const CountryLanguageSheet = ({ country, language, onCountryPicked, onLanguagePicked, onClose }: CountryLanguageSheetProps) => {
  const strings = useStrings();
  return (
    <SheetModal onClose={onClose}>
      <View style={settingsStyles.content}>
        <View style={settingsStyles.header}>
          <View style={settingsStyles.headerSide} />
          <Text style={settingsStyles.title}>{strings.countryAndLanguage}</Text>
          <Pressable accessibilityRole="button" onPress={onClose} hitSlop={12} style={settingsStyles.headerSide}>
            <Text style={[settingsStyles.link, settingsStyles.linkStrong]}>{strings.done}</Text>
          </Pressable>
        </View>
        <Text style={settingsStyles.pickerTitle}>{strings.country}</Text>
        <View style={settingsStyles.chips}>
          {COUNTRIES.map((option) => (
            <Chip key={option} label={strings.countryNames[option]} isSelected={country === option} onPress={() => onCountryPicked(option)} />
          ))}
        </View>
        <Text style={settingsStyles.pickerTitle}>{strings.languageTitle}</Text>
        <View style={settingsStyles.chips}>
          {LANGUAGE_SETTINGS.map((option) => (
            <Chip key={option} label={LANGUAGE_NAMES[option]} isSelected={language === option} onPress={() => onLanguagePicked(option)} />
          ))}
        </View>
      </View>
    </SheetModal>
  );
};

export const SettingsSheet = ({ isVisible, ...props }: SettingsSheetProps) => (isVisible ? <SettingsContent {...props} /> : null);

const SettingsContent = ({ profile, accessLevel, isNotificationGranted, onClose, onChanged, onRequestLocation, onRequestAlways, onRequestNotifications }: Omit<SettingsSheetProps, 'isVisible'>) => {
  const strings = useStrings();
  const [draft, setDraft] = useState<Profile>(profile);
  const draftStrings = getStrings({ language: profile.language, country: draft.country });
  const [openedAt] = useState(() => Date.now());
  const [rateText, setRateText] = useState(() => getRateText(getRateAt(profile, openedAt)));
  const [odometerText, setOdometerText] = useState('');
  const [suggestions, setSuggestions] = useState<CompanySuggestion[]>([]);
  const [isFeedbackVisible, setIsFeedbackVisible] = useState(false);
  const [isDiagnosticsVisible, setIsDiagnosticsVisible] = useState(false);
  const [isCountryLanguageVisible, setIsCountryLanguageVisible] = useState(false);
  const [entitlement, setEntitlement] = useState<Entitlement>(EMPTY_ENTITLEMENT);
  const [isPaywallVisible, setIsPaywallVisible] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [trialDays, setTrialDays] = useState(DEFAULT_TRIAL_DAYS);
  const [trialDaysLeft, setTrialDaysLeft] = useState(0);
  const [isAutostartVisible, setIsAutostartVisible] = useState(false);
  const [isAlwaysDisclosureVisible, setIsAlwaysDisclosureVisible] = useState(false);
  const [lastShortcutRunAt, setLastShortcutRunAt] = useState<number | null>(getLastShortcutRunAt);
  const closeAutostart = () => {
    setIsAutostartVisible(false);
    setLastShortcutRunAt(getLastShortcutRunAt());
  };
  const applyEntitlement = (value: Entitlement) => {
    setEntitlement(value);
    setIsSubscribed(getIsEntitled(value, Date.now()));
  };
  const monthlyLimitEur = MONTHLY_LIMITS_EUR[draft.country];
  const officialRate = getOfficialRate(draft.country, openedAt);
  const officialRateText = getRateText(officialRate);
  const enteredRate = getEnteredRate(rateText);
  const getRateNote = (): string | null => {
    if (enteredRate === null) {
      return strings.getRateInvalid(officialRateText);
    }
    return enteredRate > officialRate ? strings.getRateTaxable(officialRateText) : null;
  };
  const rateNote = getRateNote();

  useEffect(() => {
    void getStoredEntitlement().then(applyEntitlement);
    void getRefreshedEntitlement().then(applyEntitlement);
    void Promise.all([getStoredTrialDays(), getTrialStartedAt()]).then(([storedTrialDays, trialStartedAt]) => {
      setTrialDays(storedTrialDays);
      setTrialDaysLeft(trialStartedAt === null ? 0 : getTrialDaysLeft(trialStartedAt, storedTrialDays, Date.now()));
    });
  }, []);

  useEffect(() => {
    void getOdometer().then((odometer) => setOdometerText(odometer > 0 ? String(Math.round(odometer)) : ''));
  }, []);

  useEffect(() => {
    if (draft.companyRegCode !== '') {
      return undefined;
    }
    const timer = setTimeout(() => {
      void getCompanySuggestions(draft.companyName, draft.country).then(setSuggestions);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [draft.companyName, draft.companyRegCode, draft.country]);

  const setField = (field: keyof Profile) => (value: string) => setDraft((current) => ({ ...current, [field]: value }));

  const restartOnboarding = async () => {
    await setProfile({ ...profile, isOnboarded: false });
    onChanged();
    onClose();
  };

  const planNames: Record<Plan, string> = { year: strings.planYear, month: strings.planMonth, lifetime: strings.planLifetime };
  const getSubscriptionText = (currentEntitlement: Entitlement): string => {
    if (!isSubscribed || currentEntitlement.plan === null) {
      return trialDaysLeft > 0 ? strings.getTrialLeft(trialDaysLeft) : strings.subscriptionNone;
    }
    if (currentEntitlement.plan === 'lifetime' || currentEntitlement.expiresAt === null) {
      return strings.subscriptionLifetimeActive;
    }
    return strings.getSubscriptionUntil(planNames[currentEntitlement.plan].toLowerCase(), getFullDateText(currentEntitlement.expiresAt));
  };

  const getSubscriptionAction = (): { label: string; onPress: () => void } | null => {
    if (!isSubscribed) {
      return { label: strings.plansAction, onPress: () => setIsPaywallVisible(true) };
    }
    if (entitlement.plan === 'lifetime') {
      return null;
    }
    return { label: strings.manageShort, onPress: () => void setSubscriptionsManaged() };
  };
  const subscriptionAction = getSubscriptionAction();

  const pickCountry = (country: Country) => {
    if (country === draft.country) {
      return;
    }
    setDraft((current) => ({ ...current, country, companyRegCode: '', customRates: [] }));
    setRateText(getRateText(getOfficialRate(country, openedAt)));
  };

  const save = async () => {
    const customRates = enteredRate === null ? draft.customRates : getRatesWithChange(draft, enteredRate, openedAt);
    await setProfile({ ...draft, customRates });
    if (draft.country !== profile.country) {
      track(ANALYTICS_EVENTS.countryChanged, { country: draft.country });
    }
    if (draft.language !== profile.language) {
      track(ANALYTICS_EVENTS.languageChanged, { language: draft.language });
    }
    if (odometerText !== '') {
      await setOdometer(Number(odometerText));
    }
    onChanged();
    onClose();
  };

  const isLocationOn = accessLevel !== 'none';
  const isAlwaysOn = accessLevel === 'always';
  const isAndroid = Platform.OS === ANDROID_PLATFORM;
  const requestAlways = isAndroid ? () => setIsAlwaysDisclosureVisible(true) : onRequestAlways;
  const continueAlways = () => {
    setIsAlwaysDisclosureVisible(false);
    onRequestAlways();
  };
  const countryLanguageText = `${strings.countryNames[draft.country]} · ${getResolvedLanguage(draft.language).toUpperCase()}`;

  return (
    <SheetModal onClose={onClose}>
      <KeyboardScreen style={settingsStyles.screen} contentContainerStyle={settingsStyles.content}>
        <View style={settingsStyles.header}>
          <Pressable accessibilityRole="button" onPress={onClose} hitSlop={12} style={settingsStyles.headerSide}>
            <Text style={settingsStyles.link}>{strings.cancel}</Text>
          </Pressable>
          <Text style={settingsStyles.title}>{strings.settings}</Text>
          <Pressable accessibilityRole="button" onPress={() => void save()} hitSlop={12} style={[settingsStyles.headerSide, settingsStyles.headerEnd]}>
            <Text style={[settingsStyles.link, settingsStyles.linkStrong]}>{strings.done}</Text>
          </Pressable>
        </View>
        <SettingsGroup title={strings.groupMoney}>
          <SettingsRow label={strings.countryAndLanguage} value={`${countryLanguageText} ›`} onPress={() => setIsCountryLanguageVisible(true)} />
          <InputRow label={strings.rate} {...(rateNote === null ? {} : { subtitle: rateNote })} value={rateText} onChangeText={setRateText} keyboardType="decimal-pad" />
          {enteredRate === officialRate ? null : <SettingsRow label={strings.getRateReset(officialRateText)} tone="accent" value="↺" onPress={() => setRateText(officialRateText)} />}
          {monthlyLimitEur === null ? null : <SettingsRow label={strings.limit} value={strings.getLimitPerMonth(String(monthlyLimitEur))} />}
        </SettingsGroup>
        {getIsShortcutSupported() && !isAndroid ? (
          <SettingsGroup isHighlighted={lastShortcutRunAt === null}>
            <SettingsRow label={strings.autostartTitle} value={`${lastShortcutRunAt === null ? strings.settingOff : strings.settingOn} ›`} onPress={() => setIsAutostartVisible(true)} />
          </SettingsGroup>
        ) : null}
        <SettingsGroup title={strings.groupReport} footnote={strings.dataLocal}>
          <InputRow label={strings.driver} value={draft.driverName} onChangeText={setField('driverName')} placeholder={strings.driverPlaceholder} autoCapitalize="words" />
          <View>
            <InputRow
              label={strings.companyShort}
              {...(draft.companyRegCode === '' ? {} : { subtitle: draftStrings.getRegCode(draft.companyRegCode) })}
              value={draft.companyName}
              onChangeText={(value) => setDraft((current) => ({ ...current, companyName: value, companyRegCode: '' }))}
              placeholder={draftStrings.companyPlaceholder}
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
                <Text style={settingsStyles.suggestionTitle}>{company.name}</Text>
                <Text style={settingsStyles.small} numberOfLines={1}>{`${company.regCode} · ${company.address}`}</Text>
              </Pressable>
            ))}
          </View>
          <InputRow label={strings.carRow} value={draft.carPlate} onChangeText={setField('carPlate')} placeholder={draftStrings.platePlaceholder} autoCapitalize="characters" />
          <CarModelField variant="row" label={strings.carModel} value={draft.carModel} onChangeText={setField('carModel')} placeholder="Toyota Corolla" />
          <InputRow label={strings.odometerShort} subtitle={strings.odometerRowSubtitle} value={odometerText} onChangeText={setOdometerText} keyboardType="number-pad" placeholder="0" />
        </SettingsGroup>
        <SettingsGroup title={strings.groupAutomation}>
          <SettingsRow
            label={strings.locationTitle}
            subtitle={strings.locationSubtitle}
            value={isLocationOn ? strings.settingOnChecked : strings.settingOff}
            tone={isLocationOn ? 'muted' : 'accent'}
            {...(isLocationOn ? {} : { onPress: onRequestLocation })}
          />
          <SettingsRow
            label={strings.autoHelpTitle}
            subtitle={strings.autoHelpSubtitle}
            value={isAlwaysOn ? strings.settingOn : strings.settingOff}
            tone={isAlwaysOn ? 'muted' : 'accent'}
            onPress={isAlwaysOn ? () => void Linking.openSettings() : requestAlways}
          />
          {isAndroid ? <AndroidRecordingRows /> : null}
          {isAndroid ? (
            <SettingsRow
              label={strings.notificationsTitle}
              value={isNotificationGranted ? strings.settingOnChecked : strings.settingOff}
              tone={isNotificationGranted ? 'muted' : 'accent'}
              {...(isNotificationGranted ? {} : { onPress: onRequestNotifications })}
            />
          ) : null}
        </SettingsGroup>
        <SettingsGroup title={strings.groupSubscription}>
          <SettingsRow
            label={getSubscriptionText(entitlement)}
            {...(subscriptionAction === null ? {} : { value: subscriptionAction.label, tone: 'accent' as const, onPress: subscriptionAction.onPress })}
          />
        </SettingsGroup>
        <SettingsGroup>
          <SettingsRow label={strings.restartOnboarding} onPress={() => void restartOnboarding()} />
        </SettingsGroup>
        <View style={settingsStyles.quietLinks}>
          <Pressable accessibilityRole="button" onPress={() => setIsFeedbackVisible(true)} hitSlop={10}>
            <Text style={settingsStyles.quietLink}>{strings.feedbackTitle}</Text>
          </Pressable>
          <Text style={settingsStyles.quietLink}>·</Text>
          <Pressable accessibilityRole="button" onPress={() => setIsDiagnosticsVisible(true)} hitSlop={10}>
            <Text style={settingsStyles.quietLink}>{strings.diagnosticsTitle}</Text>
          </Pressable>
        </View>
        <Text style={settingsStyles.version}>{`Oma Auto ${nativeApplicationVersion ?? ''} (${nativeBuildVersion ?? ''})`}</Text>
      </KeyboardScreen>
      {isCountryLanguageVisible ? (
        <CountryLanguageSheet
          country={draft.country}
          language={draft.language}
          onCountryPicked={pickCountry}
          onLanguagePicked={(language) => setDraft((current) => ({ ...current, language }))}
          onClose={() => setIsCountryLanguageVisible(false)}
        />
      ) : null}
      <FeedbackSheet isVisible={isFeedbackVisible} locale={getResolvedLanguage(profile.language)} onClose={() => setIsFeedbackVisible(false)} />
      <DiagnosticsSheet isVisible={isDiagnosticsVisible} onClose={() => setIsDiagnosticsVisible(false)} />
      {isAutostartVisible ? <AutostartSheet onClose={closeAutostart} /> : null}
      {isAlwaysDisclosureVisible ? <BackgroundLocationDisclosure onContinue={continueAlways} onClose={() => setIsAlwaysDisclosureVisible(false)} /> : null}
      <Modal visible={isPaywallVisible} animationType="slide" presentationStyle="fullScreen" onRequestClose={() => setIsPaywallVisible(false)}>
        <PaywallScreen
          mode="closable"
          trialDays={trialDays}
          onClose={() => setIsPaywallVisible(false)}
          onEntitled={() => {
            setIsPaywallVisible(false);
            void getStoredEntitlement().then(applyEntitlement);
          }}
        />
      </Modal>
    </SheetModal>
  );
};

const settingsStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 22, gap: 22, paddingBottom: 48 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerSide: { minWidth: 70 },
  headerEnd: { alignItems: 'flex-end' },
  title: { fontFamily: FONTS.medium, fontSize: 17, color: COLORS.ink },
  link: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.muted },
  linkStrong: { fontFamily: FONTS.semibold, color: COLORS.ink },
  pickerTitle: { fontFamily: FONTS.medium, fontSize: 13, color: COLORS.muted, marginBottom: -12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  small: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  suggestion: { paddingVertical: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: COLORS.softLine },
  suggestionTitle: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.ink },
  quietLinks: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  version: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.faint, textAlign: 'center', marginTop: -10 },
  quietLink: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
});
