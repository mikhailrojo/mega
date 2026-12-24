import { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useMutation } from '@tanstack/react-query';
import { nativeApplicationVersion } from 'expo-application';
import { Flag } from '../components/Flag';
import { SettingsRow } from '../components/SettingsRow';
import { setFeedback } from '../api/feedback';
import { getDeviceUuid } from '../device/device-uuid';
import { LANGUAGE_NAMES } from '../i18n/strings';
import { LANGUAGE_PREFERENCES, LIVE_COUNTRY_CODES } from '../settings/settings';
import { useSettings, useStrings } from '../settings/SettingsProvider';
import { COLORS, FONTS, SPACING } from '../constants/theme';
import { PRIVACY_POLICY_URL } from '../constants/api';
import type { RootNavigation } from '../navigation/types';
import { ANALYTICS_EVENTS, track } from '../analytics/track';

const FEEDBACK_MAX_LENGTH = 2000;

export const SettingsScreen = () => {
  const navigation = useNavigation<RootNavigation>();
  const { country, languagePreference, setLanguagePreference, language } = useSettings();
  const strings = useStrings();
  const [message, setMessage] = useState('');
  const feedbackMutation = useMutation({
    mutationFn: async (feedbackMessage: string) =>
      setFeedback(await getDeviceUuid(), {
        message: feedbackMessage,
        locale: language,
        country,
        appVersion: nativeApplicationVersion,
      }),
    onSuccess: () => {
      setMessage('');
      track(ANALYTICS_EVENTS.feedbackSent);
    },
  });
  useEffect(() => {
    track(ANALYTICS_EVENTS.settingsOpened);
  }, []);
  const isSendDisabled = message.trim() === '' || feedbackMutation.isPending;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          {strings.settings}
        </Text>
        <Pressable accessibilityRole="button" onPress={() => navigation.goBack()} style={styles.closeButton}>
          <Text style={styles.closeText}>{strings.close}</Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{strings.country}</Text>
        <SettingsRow
          label={strings.countries[country]}
          leading={<Flag country={country} />}
          {...(LIVE_COUNTRY_CODES.length > 1 ? { trailing: '›', onPress: () => navigation.navigate('Country') } : {})}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{strings.language}</Text>
        {LANGUAGE_PREFERENCES.map((preference) => (
          <SettingsRow
            key={preference}
            label={preference === 'auto' ? strings.languageAuto : LANGUAGE_NAMES[preference]}
            isSelected={preference === languagePreference}
            onPress={() => setLanguagePreference(preference)}
          />
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{strings.feedback}</Text>
        <TextInput
          accessibilityLabel={strings.feedback}
          value={message}
          onChangeText={(text) => {
            setMessage(text);
            feedbackMutation.reset();
          }}
          placeholder={strings.feedbackPlaceholder}
          placeholderTextColor={COLORS.muted}
          multiline
          maxLength={FEEDBACK_MAX_LENGTH}
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: isSendDisabled }}
          disabled={isSendDisabled}
          onPress={() => feedbackMutation.mutate(message.trim())}
          style={[styles.sendButton, isSendDisabled && styles.sendButtonDisabled]}
        >
          <Text style={styles.sendText}>{strings.send}</Text>
        </Pressable>
        {feedbackMutation.isSuccess && <Text style={styles.feedbackStatus}>{strings.feedbackSent}</Text>}
        {feedbackMutation.isError && <Text style={[styles.feedbackStatus, styles.feedbackError]}>{strings.feedbackFailed}</Text>}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{strings.aboutData}</Text>
        <Text style={styles.body}>{strings.dataSources}</Text>
        <SettingsRow label={strings.privacyPolicy} trailing="↗" onPress={() => void Linking.openURL(PRIVACY_POLICY_URL)} />
        <Text style={styles.body}>{`${strings.version} ${nativeApplicationVersion ?? ''}`}</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.ground },
  content: { padding: SPACING.screen + SPACING.cardHorizontal, paddingTop: 20, paddingBottom: 48, gap: 28 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: FONTS.displayBold, fontSize: 20, color: COLORS.ink },
  closeButton: { minHeight: 44, justifyContent: 'center', paddingLeft: 12 },
  closeText: { fontFamily: FONTS.bodySemiBold, fontSize: 15, color: COLORS.home },
  section: { gap: 4 },
  sectionTitle: { fontFamily: FONTS.bodySemiBold, fontSize: 13, color: COLORS.muted, marginBottom: 4 },
  input: {
    minHeight: 110,
    padding: 14,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    fontFamily: FONTS.body,
    fontSize: 15,
    color: COLORS.ink,
    textAlignVertical: 'top',
  },
  sendButton: {
    marginTop: 10,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: COLORS.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: { opacity: 0.35 },
  sendText: { fontFamily: FONTS.bodySemiBold, fontSize: 15, color: COLORS.white },
  feedbackStatus: { marginTop: 8, fontFamily: FONTS.body, fontSize: 14, color: COLORS.renewable },
  feedbackError: { color: COLORS.home },
  body: { fontFamily: FONTS.body, fontSize: 14, lineHeight: 20, color: COLORS.muted },
});
