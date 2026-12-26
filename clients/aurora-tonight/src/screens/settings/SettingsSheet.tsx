import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Constants from 'expo-constants';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getLocales } from 'expo-localization';
import { ScreenHeader } from '../../components/ScreenHeader';
import { Check, ListRow, ListSection, Toggle } from '../../components/ListRow';
import { PrimaryButton } from '../../components/Buttons';
import { COLORS, FONTS, SPACING } from '../../constants/theme';
import { SHEET_SAFE_AREA_EDGES } from '../../constants/platform';
import { useI18n } from '../../i18n/i18n-context';
import { LANGUAGES } from '../../i18n/languages';
import { getIsNotificationPermissionGranted, setNotificationsEnabled } from '../../notifications/notifications';
import { requestLocationPermission } from '../../location/user-location';
import { getPlaceResults, type PlaceResult } from '../../location/place-search';
import { getAppState, setAppState } from '../../storage/app-state';
import { setFeedback } from '../../api/feedback';
import { getDeviceUuid } from '../../device/device-uuid';

type SettingsSheetProps = {
  isVisible: boolean;
  placeName: string;
  onClose: () => void;
  onPreferencesChange: () => void;
};

type SettingsRoute = 'settings' | 'language' | 'feedback' | 'location';

type SettingsRootProps = {
  isVisible: boolean;
  placeName: string;
  onNavigate: (route: SettingsRoute) => void;
  onClose: () => void;
  onPreferencesChange: () => void;
};

type SubscreenProps = {
  onBack: () => void;
};

type LocationPickerProps = SubscreenProps & {
  onPreferencesChange: () => void;
};

type FeedbackStatus = 'idle' | 'sending' | 'sent' | 'failed';
type SearchStatus = 'idle' | 'searching' | 'done' | 'failed';

const FEEDBACK_MAX_LENGTH = 2000;
const EMAIL_MAX_LENGTH = 254;
const UNKNOWN_VERSION = '0.0.0';

const appVersion = Constants.expoConfig?.version ?? UNKNOWN_VERSION;

const useNotificationState = (isVisible: boolean, onPreferencesChange: () => void) => {
  const [isEnabled, setIsEnabled] = useState(false);
  useEffect(() => {
    if (isVisible) {
      getIsNotificationPermissionGranted().then(setIsEnabled);
    }
  }, [isVisible]);
  const toggle = async () => {
    setIsEnabled(await setNotificationsEnabled());
    onPreferencesChange();
  };
  return { isEnabled, toggle };
};

const SettingsRoot = ({ placeName, onNavigate, onClose, onPreferencesChange, isVisible }: SettingsRootProps) => {
  const { strings, nativeName } = useI18n();
  const notifications = useNotificationState(isVisible, onPreferencesChange);
  const [isDataShown, setIsDataShown] = useState(false);
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <ScreenHeader title={strings.settings} onClose={onClose} closeLabel={strings.close} backLabel={strings.back} />
      <View style={styles.sections}>
        <ListSection title={strings.alerts}>
          <ListRow label={strings.notifications} onPress={notifications.toggle} trailing={<Toggle isOn={notifications.isEnabled} />} />
          <ListRow label={strings.location} value={placeName} onPress={() => onNavigate('location')} />
        </ListSection>
        <ListSection title={strings.language}>
          <ListRow label={strings.appLanguage} value={nativeName} onPress={() => onNavigate('language')} />
        </ListSection>
        <ListSection title={strings.help}>
          <ListRow label={strings.sendFeedback} onPress={() => onNavigate('feedback')} />
          <ListRow label={strings.dataSources} onPress={() => setIsDataShown((isShown) => !isShown)} />
          {isDataShown && <Text style={styles.note}>{strings.dataSourcesBody}</Text>}
        </ListSection>
      </View>
      <Text style={styles.version}>{strings.version(appVersion)}</Text>
    </ScrollView>
  );
};

const LocationPicker = ({ onBack, onPreferencesChange }: LocationPickerProps) => {
  const { strings } = useI18n();
  const [isManual, setIsManual] = useState(false);
  const [query, setQuery] = useState('');
  const [placeResults, setPlaceResults] = useState<PlaceResult[]>([]);
  const [status, setStatus] = useState<SearchStatus>('idle');
  useEffect(() => {
    getAppState().then((appState) => setIsManual(appState.manualLocation !== null));
  }, []);
  const chooseCurrentLocation = async () => {
    await setAppState({ manualLocation: null });
    await requestLocationPermission();
    onPreferencesChange();
    onBack();
  };
  const choosePlace = async ({ latitude, longitude, name }: PlaceResult) => {
    await setAppState({ manualLocation: { latitude, longitude, name } });
    onPreferencesChange();
    onBack();
  };
  const search = async () => {
    if (query.trim() === '' || status === 'searching') {
      return;
    }
    setStatus('searching');
    try {
      setPlaceResults(await getPlaceResults(query.trim()));
      setStatus('done');
    } catch {
      setPlaceResults([]);
      setStatus('failed');
    }
  };
  const isNothingFound = (status === 'done' && placeResults.length === 0) || status === 'failed';
  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <ScreenHeader title={strings.location} onBack={onBack} closeLabel={strings.close} backLabel={strings.back} />
      <View style={styles.list}>
        <ListRow label={strings.currentLocation} onPress={chooseCurrentLocation} trailing={isManual ? <View /> : <Check />} />
      </View>
      <TextInput
        accessibilityLabel={strings.searchPlace}
        value={query}
        onChangeText={setQuery}
        onSubmitEditing={search}
        placeholder={strings.searchPlace}
        placeholderTextColor={COLORS.faint}
        returnKeyType="search"
        autoCorrect={false}
        style={styles.searchInput}
      />
      {status === 'searching' && <Text style={styles.note}>{strings.loading}</Text>}
      {isNothingFound && <Text style={styles.note}>{strings.placeNotFound}</Text>}
      <View style={styles.list}>
        {placeResults.map((placeResult) => (
          <ListRow
            key={`${placeResult.latitude}:${placeResult.longitude}`}
            label={placeResult.name}
            value={placeResult.detail}
            onPress={() => choosePlace(placeResult)}
          />
        ))}
      </View>
    </ScrollView>
  );
};

const LanguagePicker = ({ onBack }: SubscreenProps) => {
  const { strings, code, setLanguage } = useI18n();
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <ScreenHeader title={strings.language} onBack={onBack} closeLabel={strings.close} backLabel={strings.back} />
      <View style={styles.list}>
        {LANGUAGES.map((language) => (
          <ListRow
            key={language.code}
            label={language.nativeName}
            onPress={() => setLanguage(language.code)}
            trailing={language.code === code ? <Check /> : <View />}
          />
        ))}
      </View>
      <Text style={styles.note}>{strings.languageNote}</Text>
    </ScrollView>
  );
};

const FeedbackForm = ({ onBack }: SubscreenProps) => {
  const { strings, locale } = useI18n();
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<FeedbackStatus>('idle');
  const isSent = status === 'sent';
  const send = async () => {
    if (message.trim() === '' || status === 'sending') {
      return;
    }
    setStatus('sending');
    try {
      await setFeedback(
        { message: message.trim(), locale: getLocales().at(0)?.languageTag ?? locale, appVersion, contact: email.trim() === '' ? null : email.trim() },
        await getDeviceUuid(),
      );
      setStatus('sent');
      setMessage('');
      setEmail('');
    } catch {
      setStatus('failed');
    }
  };
  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.content, styles.flex]}>
        <ScreenHeader title={strings.feedbackTitle} onBack={onBack} closeLabel={strings.close} backLabel={strings.back} />
        <Text style={styles.body}>{isSent ? strings.feedbackThanks : strings.feedbackBody}</Text>
        {!isSent && (
          <TextInput
            accessibilityLabel={strings.feedbackTitle}
            value={message}
            onChangeText={setMessage}
            placeholder={strings.feedbackPlaceholder}
            placeholderTextColor={COLORS.faint}
            multiline
            maxLength={FEEDBACK_MAX_LENGTH}
            style={styles.input}
          />
        )}
        {!isSent && (
          <TextInput
            accessibilityLabel={strings.emailOptional}
            value={email}
            onChangeText={setEmail}
            placeholder={strings.emailOptional}
            placeholderTextColor={COLORS.faint}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="emailAddress"
            maxLength={EMAIL_MAX_LENGTH}
            style={styles.searchInput}
          />
        )}
        {status === 'failed' && <Text style={styles.error}>{strings.feedbackFailed}</Text>}
        <View style={styles.footer}>
          <PrimaryButton label={isSent ? strings.back : strings.send} onPress={isSent ? onBack : send} />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

export const SettingsSheet = ({ isVisible, placeName, onClose, onPreferencesChange }: SettingsSheetProps) => {
  const [route, setRoute] = useState<SettingsRoute>('settings');
  const close = () => {
    setRoute('settings');
    onClose();
  };
  const goBack = () => setRoute('settings');
  return (
    <Modal visible={isVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <SafeAreaView style={styles.sheet} edges={SHEET_SAFE_AREA_EDGES}>
        {route === 'settings' && (
          <SettingsRoot isVisible={isVisible} placeName={placeName} onNavigate={setRoute} onClose={close} onPreferencesChange={onPreferencesChange} />
        )}
        {route === 'language' && <LanguagePicker onBack={goBack} />}
        {route === 'feedback' && <FeedbackForm onBack={goBack} />}
        {route === 'location' && <LocationPicker onBack={goBack} onPreferencesChange={onPreferencesChange} />}
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: COLORS.ground },
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: SPACING.screenHorizontal, paddingTop: 24, paddingBottom: 40 },
  sections: { marginTop: 28, gap: 32 },
  list: { marginTop: 24 },
  note: { fontFamily: FONTS.body, fontSize: 14, lineHeight: 20, color: COLORS.faint, marginTop: 12 },
  version: { marginTop: 'auto', paddingTop: 32, fontFamily: FONTS.body, fontSize: 13, color: COLORS.faint },
  body: { marginTop: 20, fontFamily: FONTS.body, fontSize: 17, lineHeight: 25, color: COLORS.muted },
  input: {
    marginTop: 24,
    minHeight: 180,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.field,
    fontFamily: FONTS.body,
    fontSize: 17,
    lineHeight: 25,
    color: COLORS.ink,
    textAlignVertical: 'top',
  },
  searchInput: {
    marginTop: 24,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.field,
    fontFamily: FONTS.body,
    fontSize: 17,
    color: COLORS.ink,
  },
  error: { marginTop: 12, fontFamily: FONTS.body, fontSize: 14, color: COLORS.body },
  footer: { marginTop: 'auto', paddingTop: 24 },
});
