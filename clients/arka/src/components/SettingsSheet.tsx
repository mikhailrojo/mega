import { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { nativeApplicationVersion } from 'expo-application';
import * as Haptics from 'expo-haptics';
import { setFeedback } from '../api/feedback';
import { ANALYTICS_EVENTS, track } from '../analytics/track';
import { LANGUAGE_NAMES } from '../i18n/strings';
import { LANGUAGE_PREFERENCES } from '../settings/settings';
import { useSettings, useStrings } from '../settings/SettingsProvider';
import { COLORS, FONTS } from '../constants';

type SettingsSheetProps = {
  isVisible: boolean;
  deviceUuid: string | null;
  onClose: () => void;
};

type FeedbackState = 'idle' | 'sending' | 'sent' | 'failed';

const FEEDBACK_MAX_LENGTH = 2000;

export const SettingsSheet = ({ isVisible, deviceUuid, onClose }: SettingsSheetProps) => {
  const { languagePreference, setLanguagePreference, language } = useSettings();
  const strings = useStrings();
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [feedbackState, setFeedbackState] = useState<FeedbackState>('idle');
  const isSendDisabled = message.trim() === '' || feedbackState === 'sending' || !deviceUuid;

  const handleSend = async () => {
    if (!deviceUuid) {
      return;
    }
    setFeedbackState('sending');
    try {
      await setFeedback(deviceUuid, {
        message: message.trim(),
        locale: language,
        appVersion: nativeApplicationVersion,
        ...(email.trim() === '' ? {} : { contact: email.trim() }),
      });
      setMessage('');
      setFeedbackState('sent');
      track(ANALYTICS_EVENTS.feedbackSent);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      setFeedbackState('failed');
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  return (
    <Modal visible={isVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.title} accessibilityRole="header">
            {strings.settings}
          </Text>
          <Pressable accessibilityRole="button" onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeText}>{strings.close}</Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{strings.language}</Text>
          <View style={styles.group}>
            {LANGUAGE_PREFERENCES.map((preference) => {
              const isSelected = preference === languagePreference;
              return (
                <Pressable
                  key={preference}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => {
                    void Haptics.selectionAsync();
                    setLanguagePreference(preference);
                  }}
                  style={styles.row}
                >
                  <Text style={styles.rowLabel}>
                    {preference === 'auto' ? strings.languageAuto : LANGUAGE_NAMES[preference]}
                  </Text>
                  {isSelected && <Text style={styles.check}>✓</Text>}
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{strings.feedback}</Text>
          <TextInput
            accessibilityLabel={strings.feedback}
            value={message}
            onChangeText={(text) => {
              setMessage(text);
              setFeedbackState('idle');
            }}
            placeholder={strings.feedbackPlaceholder}
            placeholderTextColor={COLORS.muted}
            multiline
            maxLength={FEEDBACK_MAX_LENGTH}
            style={styles.input}
          />
          <TextInput
            accessibilityLabel={strings.feedbackEmailPlaceholder}
            value={email}
            onChangeText={setEmail}
            placeholder={strings.feedbackEmailPlaceholder}
            placeholderTextColor={COLORS.muted}
            keyboardType="email-address"
            textContentType="emailAddress"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect={false}
            style={[styles.input, styles.emailInput]}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: isSendDisabled }}
            disabled={isSendDisabled}
            onPress={() => void handleSend()}
            style={[styles.sendButton, isSendDisabled && styles.sendButtonDisabled]}
          >
            {feedbackState === 'sending' ? (
              <ActivityIndicator color={COLORS.background} />
            ) : (
              <Text style={styles.sendText}>{strings.send}</Text>
            )}
          </Pressable>
          {feedbackState === 'sent' && <Text style={styles.status}>{strings.feedbackSent}</Text>}
          {feedbackState === 'failed' && <Text style={[styles.status, styles.statusError]}>{strings.feedbackFailed}</Text>}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{strings.aboutMusic}</Text>
          <Text style={styles.body}>{strings.aboutMusicBody}</Text>
          <Text style={styles.body}>{`${strings.version} ${nativeApplicationVersion ?? ''}`}</Text>
        </View>
      </ScrollView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingBottom: 48, gap: 28 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: COLORS.ink, fontFamily: FONTS.heading, fontSize: 22 },
  closeButton: { minHeight: 44, justifyContent: 'center', paddingLeft: 12 },
  closeText: { color: COLORS.warm, fontSize: 17, fontWeight: '600' },
  section: { gap: 8 },
  sectionTitle: { color: COLORS.muted, fontSize: 13, fontWeight: '600' },
  group: {
    borderRadius: 18,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    overflow: 'hidden',
  },
  row: {
    minHeight: 50,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.glassBorder,
  },
  rowLabel: { color: COLORS.ink, fontSize: 16 },
  check: { color: COLORS.warm, fontSize: 18, fontWeight: '700' },
  emailInput: { minHeight: 52 },
  input: {
    minHeight: 120,
    padding: 14,
    borderRadius: 18,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    color: COLORS.ink,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  sendButton: {
    minHeight: 50,
    borderRadius: 16,
    backgroundColor: COLORS.warm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: { opacity: 0.4 },
  sendText: { color: COLORS.background, fontFamily: FONTS.heading, fontSize: 16 },
  status: { color: COLORS.warm, fontSize: 14 },
  statusError: { color: COLORS.danger },
  body: { color: COLORS.muted, fontSize: 14, lineHeight: 20 },
});
