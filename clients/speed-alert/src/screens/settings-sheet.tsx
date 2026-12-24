import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { nativeApplicationVersion } from 'expo-application';

import { ANALYTICS_EVENTS, track } from '../analytics/track';
import { setFeedback } from '../api/feedback';
import { FEEDBACK_MAX_LENGTH } from '../constants';
import { getDeviceUuid } from '../device/device-uuid';
import { LANGUAGE_NAMES } from '../i18n/strings';
import { LANGUAGE_PREFERENCES, THEME_PREFERENCES } from '../settings/settings';
import type { ThemePreference } from '../settings/settings';
import { getDeviceRegionCode } from '../settings/settings-storage';
import { useSettings } from '../settings/settings-provider';
import { FONTS } from '../theme/palettes';

type FeedbackStatus = 'idle' | 'sending' | 'sent' | 'failed';

const SectionTitle = ({ title }: { title: string }) => {
  const { palette } = useSettings();
  return <Text style={{ fontFamily: FONTS.extraBold, fontSize: 13, letterSpacing: 1, color: palette.muted, textTransform: 'uppercase' }}>{title}</Text>;
};

export const SettingsSheet = ({ isVisible, onClose }: { isVisible: boolean; onClose: () => void }) => {
  const { palette, strings, language, languagePreference, setLanguagePreference, themePreference, setThemePreference } = useSettings();
  const [message, setMessage] = useState('');
  const [feedbackStatus, setFeedbackStatus] = useState<FeedbackStatus>('idle');

  const themeLabels: Record<ThemePreference, string> = {
    auto: strings.themeAuto,
    light: strings.themeLight,
    dark: strings.themeDark,
  };
  const isSendDisabled = message.trim() === '' || feedbackStatus === 'sending';

  useEffect(() => {
    if (isVisible) {
      track(ANALYTICS_EVENTS.settingsOpened);
    }
  }, [isVisible]);

  const sendFeedback = async () => {
    setFeedbackStatus('sending');
    try {
      await setFeedback(await getDeviceUuid(), {
        message: message.trim(),
        locale: language,
        country: getDeviceRegionCode(),
        appVersion: nativeApplicationVersion,
      });
      setMessage('');
      setFeedbackStatus('sent');
      track(ANALYTICS_EVENTS.feedbackSent);
    } catch {
      setFeedbackStatus('failed');
    }
  };

  return (
    <Modal visible={isVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: palette.sheetBackground }}>
        <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 48, gap: 28 }} keyboardShouldPersistTaps="handled">
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text accessibilityRole="header" style={{ fontFamily: FONTS.black, fontSize: 28, color: palette.text }}>
              {strings.settings}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={strings.close}
              onPress={onClose}
              style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.sheetControl }}
            >
              <SymbolView name="xmark" size={18} weight="bold" tintColor={palette.text} />
            </Pressable>
          </View>

          <View style={{ gap: 12 }}>
            <SectionTitle title={strings.theme} />
            <View style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: 18, backgroundColor: palette.sheetControl }}>
              {THEME_PREFERENCES.map((preference) => {
                const isSelected = preference === themePreference;
                return (
                  <Pressable
                    key={preference}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => setThemePreference(preference)}
                    style={{
                      flex: 1,
                      minHeight: 44,
                      borderRadius: 14,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: isSelected ? palette.accent : 'transparent',
                      boxShadow: isSelected ? `0 6px 16px ${palette.glow}` : undefined,
                    }}
                  >
                    <Text style={{ fontFamily: FONTS.extraBold, fontSize: 15, color: isSelected ? palette.onAccent : palette.text }}>{themeLabels[preference]}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={{ gap: 12 }}>
            <SectionTitle title={strings.language} />
            <View style={{ borderRadius: 18, backgroundColor: palette.sheetControl, paddingHorizontal: 16 }}>
              {LANGUAGE_PREFERENCES.map((preference, index) => {
                const isSelected = preference === languagePreference;
                return (
                  <Pressable
                    key={preference}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => setLanguagePreference(preference)}
                    style={{
                      minHeight: 52,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderTopWidth: index === 0 ? 0 : 1,
                      borderTopColor: palette.sheetDivider,
                    }}
                  >
                    <Text style={{ fontFamily: FONTS.bold, fontSize: 16, color: palette.text }}>
                      {preference === 'auto' ? strings.languageAuto : LANGUAGE_NAMES[preference]}
                    </Text>
                    {isSelected ? <SymbolView name="checkmark" size={18} weight="bold" tintColor={palette.accent} /> : null}
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={{ gap: 12 }}>
            <SectionTitle title={strings.feedback} />
            <TextInput
              accessibilityLabel={strings.feedback}
              value={message}
              onChangeText={(text) => {
                setMessage(text);
                setFeedbackStatus('idle');
              }}
              placeholder={strings.feedbackPlaceholder}
              placeholderTextColor={palette.muted}
              multiline
              maxLength={FEEDBACK_MAX_LENGTH}
              style={{
                minHeight: 120,
                padding: 16,
                borderRadius: 18,
                backgroundColor: palette.sheetControl,
                fontFamily: FONTS.semiBold,
                fontSize: 16,
                color: palette.text,
                textAlignVertical: 'top',
              }}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: isSendDisabled }}
              disabled={isSendDisabled}
              onPress={() => void sendFeedback()}
              style={{
                minHeight: 52,
                borderRadius: 999,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: palette.accent,
                opacity: isSendDisabled ? 0.4 : 1,
              }}
            >
              <Text style={{ fontFamily: FONTS.black, fontSize: 17, color: palette.onAccent }}>{strings.send}</Text>
            </Pressable>
            {feedbackStatus === 'sent' ? <Text style={{ fontFamily: FONTS.bold, fontSize: 15, color: palette.text }}>{strings.feedbackSent}</Text> : null}
            {feedbackStatus === 'failed' ? <Text style={{ fontFamily: FONTS.bold, fontSize: 15, color: palette.accent }}>{strings.feedbackFailed}</Text> : null}
          </View>

          <Text selectable style={{ fontFamily: FONTS.semiBold, fontSize: 14, color: palette.muted }}>
            {`${strings.version} ${nativeApplicationVersion ?? ''}`}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};
