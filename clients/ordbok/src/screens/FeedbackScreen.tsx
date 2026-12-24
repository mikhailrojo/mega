import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';

import { sendFeedback } from '../feedback/sendFeedback';
import { useLanguage } from '../i18n/LanguageContext';
import { useColors } from '../theme/colors';
import { CAPSULE_RADIUS, CARD_RADIUS, SCREEN_PADDING } from '../theme/layout';

type SendStatus = 'idle' | 'sending' | 'success' | 'error';

const MESSAGE_MAX_LENGTH = 4000;
const CONTACT_MAX_LENGTH = 200;
const MESSAGE_MIN_HEIGHT = 140;

export const FeedbackScreen = () => {
  const colors = useColors();
  const { t, language } = useLanguage();
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [status, setStatus] = useState<SendStatus>('idle');

  const isSending = status === 'sending';
  const canSend = message.trim().length > 0 && !isSending;

  const handleSend = async () => {
    setStatus('sending');
    try {
      await sendFeedback({ message, contact, locale: language });
      setMessage('');
      setContact('');
      setStatus('success');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      setStatus('error');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const inputStyle = [
    styles.input,
    { color: colors.textPrimary, backgroundColor: colors.background },
  ];

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.hint, { color: colors.textSecondary }]}>
        {t.feedbackHint}
      </Text>
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <TextInput
          value={message}
          onChangeText={(text) => {
            setMessage(text);
            setStatus('idle');
          }}
          placeholder={t.feedbackMessagePlaceholder}
          placeholderTextColor={colors.textTertiary}
          multiline
          maxLength={MESSAGE_MAX_LENGTH}
          textAlignVertical="top"
          style={[...inputStyle, styles.message]}
        />
        <TextInput
          value={contact}
          onChangeText={setContact}
          placeholder={t.feedbackContactPlaceholder}
          placeholderTextColor={colors.textTertiary}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          maxLength={CONTACT_MAX_LENGTH}
          style={inputStyle}
        />
        <Pressable
          onPress={handleSend}
          disabled={!canSend}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.button,
            {
              backgroundColor: colors.accent,
              opacity: canSend ? 1 : 0.4,
              transform: [{ scale: pressed ? 0.97 : 1 }],
            },
          ]}
        >
          {isSending ? (
            <ActivityIndicator color={colors.background} />
          ) : (
            <Text style={[styles.buttonText, { color: colors.background }]}>
              {t.feedbackSend}
            </Text>
          )}
        </Pressable>
      </View>
      {status === 'success' ? (
        <Text style={[styles.status, { color: colors.accent }]}>
          {t.feedbackSuccess}
        </Text>
      ) : null}
      {status === 'error' ? (
        <Text style={[styles.status, { color: colors.warningFg }]}>
          {t.feedbackError}
        </Text>
      ) : null}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: SCREEN_PADDING,
    gap: 12,
  },
  hint: {
    fontSize: 15,
    paddingHorizontal: 4,
    textAlign: 'left',
  },
  card: {
    gap: 12,
    padding: SCREEN_PADDING,
    borderRadius: CARD_RADIUS,
    borderCurve: 'continuous',
  },
  input: {
    fontSize: 17,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderCurve: 'continuous',
    textAlign: 'left',
  },
  message: {
    minHeight: MESSAGE_MIN_HEIGHT,
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
    borderRadius: CAPSULE_RADIUS,
  },
  buttonText: {
    fontSize: 17,
    fontWeight: '600',
  },
  status: {
    fontSize: 15,
    fontWeight: '500',
    paddingHorizontal: 4,
    textAlign: 'left',
  },
});
