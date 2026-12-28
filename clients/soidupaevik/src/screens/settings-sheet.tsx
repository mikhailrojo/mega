import { useEffect, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Linking, Modal, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';

import { SheetModal } from '../components/sheet-modal';
import { getCompanySuggestions, type CompanySuggestion } from '../api/companies';
import { Button, Chip, Field, Muted } from '../components/ui';
import { ANALYTICS_EVENTS, track } from '../analytics/track';
import { COUNTRIES, COUNTRY_RULES, getCountryRate, type Country } from '../country/country';
import { getCarConnectionLog, type CarConnectionLog } from '../car/car-diagnostics';
import { getEuroText, getFullDateText, getTimeText } from '../format';
import { EMPTY_ENTITLEMENT, getIsEntitled, type Entitlement } from '../subscription/entitlement';
import type { Plan } from '../subscription/plans';
import { getRefreshedEntitlement, getStoredEntitlement, setSubscriptionsManaged } from '../subscription/store';
import { getResolvedLanguage } from '../i18n/language';
import { LANGUAGE_NAMES, type LanguageSetting } from '../i18n/strings';
import { useStrings } from '../i18n/strings-context';
import { getOdometer, setOdometer, setProfile, type Profile } from '../storage/profile';
import { COLORS, FONTS } from '../theme';
import type { AccessLevel } from '../tracking/tracking';
import { getDeviceUuid } from '../device/device-uuid';
import { getMotionAuthorization, getRequestedMotionAuthorization, type MotionAuthorization } from '../../modules/motion-activity';
import { DiagnosticsSheet } from './diagnostics-sheet';
import { FeedbackSheet } from './feedback-sheet';
import { PaywallScreen } from './onboarding-screen';
import { DEFAULT_TRIAL_DAYS, getTrialDaysLeft } from '../subscription/trial';
import { getStoredTrialDays, getTrialStartedAt } from '../subscription/trial-store';

type SettingsSheetProps = {
  isVisible: boolean;
  profile: Profile;
  accessLevel: AccessLevel;
  isNotificationGranted: boolean;
  onClose: () => void;
  onChanged: () => void;
  onRequestAccess: () => void;
  onRequestNotifications: () => void;
};

const LANGUAGE_SETTINGS: LanguageSetting[] = ['auto', 'ru', 'et', 'en'];
const SEARCH_DELAY_MS = 350;

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <View style={settingsStyles.groupBlock}>
    <Text style={settingsStyles.groupTitle}>{title}</Text>
    <View style={settingsStyles.group}>{children}</View>
  </View>
);

type StatusRowProps = {
  title: string;
  status: string;
  actionLabel: string;
  isOn: boolean;
  onAction: () => void;
};

const StatusRow = ({ title, status, actionLabel, isOn, onAction }: StatusRowProps) => (
  <View style={settingsStyles.statusRow}>
    <View style={settingsStyles.statusText}>
      <Text style={settingsStyles.rowTitle}>{title}</Text>
      <Muted>{status}</Muted>
    </View>
    {isOn ? null : (
      <Pressable accessibilityRole="button" onPress={onAction} hitSlop={8} style={settingsStyles.statusButton}>
        <Text style={settingsStyles.statusButtonText}>{actionLabel}</Text>
      </Pressable>
    )}
  </View>
);

export const SettingsSheet = ({ isVisible, ...props }: SettingsSheetProps) => (isVisible ? <SettingsContent {...props} /> : null);

const SettingsContent = ({ profile, accessLevel, isNotificationGranted, onClose, onChanged, onRequestAccess, onRequestNotifications }: Omit<SettingsSheetProps, 'isVisible'>) => {
  const strings = useStrings();
  const [draft, setDraft] = useState<Profile>(profile);
  const [rateText, setRateText] = useState(getEuroText(profile.ratePerKm));
  const [odometerText, setOdometerText] = useState('');
  const [suggestions, setSuggestions] = useState<CompanySuggestion[]>([]);
  const [isFeedbackVisible, setIsFeedbackVisible] = useState(false);
  const [deviceUuid, setDeviceUuid] = useState('');
  const [isDiagnosticsVisible, setIsDiagnosticsVisible] = useState(false);
  const [carLog, setCarLog] = useState<CarConnectionLog>({ connectedAt: null, disconnectedAt: null });
  const [entitlement, setEntitlement] = useState<Entitlement>(EMPTY_ENTITLEMENT);
  const [isPaywallVisible, setIsPaywallVisible] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [trialDays, setTrialDays] = useState(DEFAULT_TRIAL_DAYS);
  const [trialDaysLeft, setTrialDaysLeft] = useState(0);
  const [motionAuthorization, setMotionAuthorization] = useState<MotionAuthorization>(getMotionAuthorization);
  const requestMotion = async () => {
    if (motionAuthorization !== 'notDetermined') {
      await Linking.openSettings();
      return;
    }
    setMotionAuthorization(await getRequestedMotionAuthorization());
  };
  const applyEntitlement = (value: Entitlement) => {
    setEntitlement(value);
    setIsSubscribed(getIsEntitled(value, Date.now()));
  };
  const countryRules = COUNTRY_RULES[draft.country];

  useEffect(() => {
    void getDeviceUuid().then(setDeviceUuid);
    void getCarConnectionLog().then(setCarLog);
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

  const pickCountry = (country: Country) => {
    setDraft((current) => ({ ...current, country }));
    setRateText(getEuroText(COUNTRY_RULES[country].ratePerKm));
  };

  const save = async () => {
    const ratePerKm = getCountryRate(draft.country, Number(rateText.replace(',', '.')) || countryRules.ratePerKm);
    await setProfile({ ...draft, ratePerKm });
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

  return (
    <SheetModal onClose={onClose}>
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
          <Group title={strings.groupMoney}>
            <Text style={settingsStyles.small}>{strings.country}</Text>
            <View style={settingsStyles.chips}>
              {COUNTRIES.map((country) => (
                <Chip key={country} label={strings.countryNames[country]} isSelected={draft.country === country} onPress={() => pickCountry(country)} />
              ))}
            </View>
            <Field label={strings.rate} value={rateText} onChangeText={setRateText} keyboardType="decimal-pad" hint={strings.getRateHint(getEuroText(countryRules.ratePerKm))} />
            <View style={settingsStyles.readRow}>
              <Text style={settingsStyles.rowTitle}>{strings.limit}</Text>
              <Muted>{countryRules.monthlyLimitEur === null ? strings.noLimit : strings.getLimitPerMonth(String(countryRules.monthlyLimitEur))}</Muted>
            </View>
          </Group>
          <Group title={strings.groupReport}>
            <Field label={strings.driver} value={draft.driverName} onChangeText={setField('driverName')} placeholder={strings.driverPlaceholder} autoCapitalize="words" />
            <Field
              label={strings.company}
              value={draft.companyName}
              onChangeText={(value) => setDraft((current) => ({ ...current, companyName: value, companyRegCode: '' }))}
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
                style={settingsStyles.suggestion}
              >
                <Text style={settingsStyles.rowTitle}>{company.name}</Text>
                <Text style={settingsStyles.small} numberOfLines={1}>{`${company.regCode} · ${company.address}`}</Text>
              </Pressable>
            ))}
            <Field label={strings.carPlate} value={draft.carPlate} onChangeText={setField('carPlate')} placeholder="123 ABC" autoCapitalize="characters" />
            <Field label={strings.carModel} value={draft.carModel} onChangeText={setField('carModel')} />
            <Field label={strings.odometerNowKm} value={odometerText} onChangeText={setOdometerText} keyboardType="number-pad" hint={strings.odometerSettingsHint} />
          </Group>
          <Group title={strings.groupAutomation}>
            <StatusRow title={strings.accessTitle} status={strings.accessStatuses[accessLevel]} actionLabel={strings.enable} isOn={accessLevel === 'always'} onAction={onRequestAccess} />
            <StatusRow
              title={strings.notificationsTitle}
              status={isNotificationGranted ? strings.notificationsOn : strings.notificationsOff}
              actionLabel={strings.enable}
              isOn={isNotificationGranted}
              onAction={onRequestNotifications}
            />
            {motionAuthorization === 'unavailable' ? null : (
              <StatusRow
                title={strings.motionTitle}
                status={strings.motionStatuses[motionAuthorization]}
                actionLabel={strings.enable}
                isOn={motionAuthorization === 'authorized'}
                onAction={() => void requestMotion()}
              />
            )}
            <Text style={settingsStyles.small}>
              {carLog.connectedAt === null ? strings.carNeverConnected : strings.getCarLastConnected(`${getFullDateText(carLog.connectedAt)} ${getTimeText(carLog.connectedAt)}`)}
            </Text>
            <Pressable accessibilityRole="button" onPress={() => void Linking.openSettings()} hitSlop={8}>
              <Text style={settingsStyles.small}>{strings.openSettings}</Text>
            </Pressable>
          </Group>
          <Group title={strings.groupSubscription}>
            <Muted>{getSubscriptionText(entitlement)}</Muted>
            {isSubscribed && entitlement.plan !== 'lifetime' ? (
              <Pressable accessibilityRole="button" onPress={() => void setSubscriptionsManaged()} style={settingsStyles.readRow}>
                <Text style={settingsStyles.rowTitle}>{strings.manageSubscription}</Text>
                <Text style={settingsStyles.chevron}>›</Text>
              </Pressable>
            ) : null}
            {isSubscribed ? null : (
              <Pressable accessibilityRole="button" onPress={() => setIsPaywallVisible(true)} style={settingsStyles.readRow}>
                <Text style={settingsStyles.rowTitle}>{strings.subscribe}</Text>
                <Text style={settingsStyles.chevron}>›</Text>
              </Pressable>
            )}
          </Group>
          <Group title={strings.groupApp}>
            <View style={settingsStyles.chips}>
              {LANGUAGE_SETTINGS.map((language) => (
                <Chip key={language} label={LANGUAGE_NAMES[language]} isSelected={draft.language === language} onPress={() => setDraft((current) => ({ ...current, language }))} />
              ))}
            </View>
            <Pressable accessibilityRole="button" onPress={() => setIsFeedbackVisible(true)} style={settingsStyles.readRow}>
              <Text style={settingsStyles.rowTitle}>{strings.feedbackTitle}</Text>
              <Text style={settingsStyles.chevron}>›</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => void Share.share({ message: deviceUuid })} style={settingsStyles.deviceRow}>
              <Text style={settingsStyles.rowTitle}>{strings.deviceIdTitle}</Text>
              <Text selectable style={settingsStyles.deviceId} numberOfLines={1}>{deviceUuid}</Text>
              <Muted>{strings.deviceIdHint}</Muted>
            </Pressable>
            <Muted>{strings.dataLocal}</Muted>
          </Group>
          <Button title={strings.restartOnboarding} variant="outline" onPress={() => void restartOnboarding()} />
          <Pressable accessibilityRole="button" onPress={() => setIsDiagnosticsVisible(true)} style={settingsStyles.readRow}>
            <Text style={settingsStyles.small}>{strings.diagnosticsTitle}</Text>
            <Text style={settingsStyles.small}>›</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
      <FeedbackSheet isVisible={isFeedbackVisible} locale={getResolvedLanguage(profile.language)} onClose={() => setIsFeedbackVisible(false)} />
      <DiagnosticsSheet isVisible={isDiagnosticsVisible} onClose={() => setIsDiagnosticsVisible(false)} />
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
  content: { padding: 22, gap: 20, paddingBottom: 48 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontFamily: FONTS.medium, fontSize: 17, color: COLORS.ink },
  link: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.muted },
  linkStrong: { fontFamily: FONTS.semibold, color: COLORS.ink },
  groupBlock: { gap: 6 },
  groupTitle: { fontFamily: FONTS.medium, fontSize: 13, color: COLORS.muted, paddingHorizontal: 4 },
  group: { backgroundColor: COLORS.card, borderRadius: 16, borderWidth: 1, borderColor: COLORS.softLine, padding: 14, gap: 14 },
  readRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  deviceRow: { gap: 2 },
  deviceId: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  rowTitle: { fontFamily: FONTS.medium, fontSize: 16, color: COLORS.ink },
  small: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  statusText: { flex: 1, gap: 2 },
  statusButton: { height: 34, borderRadius: 17, backgroundColor: COLORS.ground, paddingHorizontal: 14, justifyContent: 'center' },
  statusButtonText: { fontFamily: FONTS.medium, fontSize: 14, color: COLORS.groundInk },
  chevron: { fontFamily: FONTS.regular, fontSize: 20, color: COLORS.faint },
  suggestion: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.softLine },
});
