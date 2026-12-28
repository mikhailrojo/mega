import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { nativeApplicationVersion } from 'expo-application';

import { SheetModal } from '../components/sheet-modal';
import { ANALYTICS_EVENTS, track } from '../analytics/track';
import { setFeedback } from '../api/feedback';
import { Button, Field, Muted, Title } from '../components/ui';
import { getDeviceUuid } from '../device/device-uuid';
import { useStrings } from '../i18n/strings-context';
import { COLORS, FONTS } from '../theme';
import { KeyboardScreen } from '../components/keyboard-screen';

type FeedbackSheetProps = {
  isVisible: boolean;
  locale: string;
  onClose: () => void;
};

type SendState = 'idle' | 'sending' | 'sent' | 'failed';

export const FeedbackSheet = ({ isVisible, ...props }: FeedbackSheetProps) => (isVisible ? <FeedbackContent {...props} /> : null);

const FeedbackContent = ({ locale, onClose }: Omit<FeedbackSheetProps, 'isVisible'>) => {
  const strings = useStrings();
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [sendState, setSendState] = useState<SendState>('idle');

  const send = async () => {
    setSendState('sending');
    try {
      const trimmedContact = contact.trim();
      await setFeedback(await getDeviceUuid(), {
        message: message.trim(),
        locale,
        appVersion: nativeApplicationVersion,
        ...(trimmedContact === '' ? {} : { contact: trimmedContact }),
      });
      track(ANALYTICS_EVENTS.feedbackSent, { hasContact: trimmedContact !== '' });
      setSendState('sent');
    } catch {
      setSendState('failed');
    }
  };

  return (
    <SheetModal onClose={onClose}>
      <KeyboardScreen
        style={feedbackStyles.screen}
        contentContainerStyle={feedbackStyles.content}
        footer={
          <View style={feedbackStyles.footer}>
            {sendState === 'sent' ? (
              <Button title={strings.done} onPress={onClose} />
            ) : (
              <Button title={strings.send} variant="accent" onPress={() => void send()} isDisabled={message.trim() === '' || sendState === 'sending'} />
            )}
          </View>
        }
      >
        <Pressable accessibilityRole="button" onPress={onClose} hitSlop={12}>
          <Text style={feedbackStyles.link}>{strings.close}</Text>
        </Pressable>
        <Title>{strings.feedbackTitle}</Title>
        <Muted>{sendState === 'sent' ? strings.feedbackSent : strings.feedbackText}</Muted>
        {sendState === 'sent' ? null : (
          <>
            <Field label={strings.feedbackMessage} value={message} onChangeText={setMessage} autoCapitalize="sentences" isMultiline />
            <Field label={strings.feedbackContact} value={contact} onChangeText={setContact} autoCapitalize="none" keyboardType="email-address" />
            {sendState === 'failed' ? <Text style={feedbackStyles.error}>{strings.feedbackFailed}</Text> : null}
          </>
        )}
      </KeyboardScreen>
    </SheetModal>
  );
};

const feedbackStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 22, gap: 18 },
  link: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.muted },
  error: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.danger },
  footer: { paddingHorizontal: 22, paddingVertical: 16 },
});
