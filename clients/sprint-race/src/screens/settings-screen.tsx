import { useState } from 'react';
import type { ReactNode } from 'react';
import { Linking, Pressable, Text, TextInput, View } from 'react-native';
import * as Application from 'expo-application';
import { getLocales } from 'expo-localization';

import { Avatar, getAnimal } from '../animals';
import { setFeedback } from '../api';
import { ChevronIcon } from '../components/icons';
import { Sheet } from '../components/sheet';
import { DANGER, FILL, INK, PRIVACY_POLICY_URL, SEPARATOR } from '../constants';
import { LANGUAGES, LANGUAGE_NAMES } from '../i18n/language';
import type { Language } from '../i18n/language';
import { useStrings } from '../i18n/strings-context';
import type { Look } from '../looks';
import { typography } from '../styles';
import { PrimaryButton } from '../ui';

const SEGMENT_TRACK = '#E5E5EA';
const SEGMENT_SELECTED = { backgroundColor: '#FFFFFF', shadowColor: '#000000', shadowOpacity: 0.12, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } };

type SettingsRowProps = { children: ReactNode; isFirst: boolean; onPress?: () => void };

const SettingsRow = ({ children, isFirst, onPress }: SettingsRowProps) => (
  <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, paddingHorizontal: 16, borderTopWidth: isFirst ? 0 : 0.5, borderTopColor: SEPARATOR, backgroundColor: pressed ? '#ECECF0' : '#FFFFFF' }]}>
    {children}
  </Pressable>
);

const SettingsGroup = ({ title, children }: { title: string; children: ReactNode }) => (
  <View style={{ gap: 6, paddingHorizontal: 16 }}>
    <Text style={[typography.caption, { paddingHorizontal: 16 }]}>{title}</Text>
    <View style={{ borderRadius: 12, borderCurve: 'continuous', overflow: 'hidden' }}>{children}</View>
  </View>
);

type SettingsSheetProps = {
  visible: boolean;
  name: string;
  animalId: string;
  look: Look;
  groupCount: number;
  onClose: () => void;
  onOpenProfile: () => void;
  onDismiss: () => void;
  onLanguageChange: (language: Language) => void;
  onOpenGroups: () => void;
  onPrivacyOpened: () => void;
  onFeedbackSent: () => void;
};

export const SettingsSheet = ({ visible, name, animalId, look, groupCount, onClose, onOpenProfile, onDismiss, onLanguageChange, onOpenGroups, onPrivacyOpened, onFeedbackSent }: SettingsSheetProps) => {
  const { strings, language } = useStrings();
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackState, setFeedbackState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  const sendFeedback = async () => {
    setFeedbackState('sending');
    try {
      await setFeedback({ message: feedbackText.trim(), locale: language, country: getLocales().at(0)?.regionCode ?? null, appVersion: Application.nativeApplicationVersion });
      setFeedbackText('');
      setFeedbackState('sent');
      onFeedbackSent();
    } catch {
      setFeedbackState('failed');
    }
  };

  return (
    <Sheet visible={visible} title={strings.settingsTitle} onClose={onClose} onDismiss={onDismiss} background={FILL}>
      <View style={{ gap: 24 }}>
        <SettingsGroup title={strings.youSection}>
          <SettingsRow isFirst onPress={onOpenProfile}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 }}>
              <Avatar animal={getAnimal(animalId)} look={look} size={44} />
              <View>
                <Text style={typography.bodyStrong}>{name || strings.noNameYet}</Text>
                <Text style={typography.caption}>{strings.profile}</Text>
              </View>
            </View>
            <ChevronIcon />
          </SettingsRow>
        </SettingsGroup>
        <SettingsGroup title={strings.languageSection}>
          <View style={{ flexDirection: 'row', gap: 2, padding: 2, backgroundColor: SEGMENT_TRACK }}>
            {LANGUAGES.map((option) => (
              <Pressable
                key={option}
                onPress={() => onLanguageChange(option)}
                accessibilityState={{ selected: option === language }}
                style={[{ flex: 1, height: 36, borderRadius: 9, alignItems: 'center', justifyContent: 'center' }, option === language && SEGMENT_SELECTED]}
              >
                <Text style={[typography.body, { fontSize: 15, fontWeight: option === language ? '600' : '400' }]}>{LANGUAGE_NAMES[option]}</Text>
              </Pressable>
            ))}
          </View>
        </SettingsGroup>
        <SettingsGroup title={strings.groupSection}>
          <SettingsRow isFirst onPress={onOpenGroups}>
            <Text style={typography.body}>{groupCount === 0 ? strings.noGroup : strings.myGroups}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>{groupCount > 0 ? <Text style={typography.secondary}>{strings.groupsCount(groupCount)}</Text> : null}<ChevronIcon /></View>
          </SettingsRow>
        </SettingsGroup>
        <SettingsGroup title={strings.aboutSection}>
          <SettingsRow isFirst onPress={() => { onPrivacyOpened(); void Linking.openURL(PRIVACY_POLICY_URL); }}><Text style={typography.body}>{strings.privacyPolicy}</Text><ChevronIcon /></SettingsRow>
          <SettingsRow isFirst={false} onPress={() => { setFeedbackState('idle'); setIsFeedbackOpen(!isFeedbackOpen); }}><Text style={typography.body}>{strings.contactUs}</Text><ChevronIcon /></SettingsRow>
          {isFeedbackOpen ? (
            <View style={{ backgroundColor: '#FFFFFF', padding: 16, gap: 12, borderTopWidth: 0.5, borderTopColor: SEPARATOR }}>
              <TextInput value={feedbackText} onChangeText={setFeedbackText} placeholder={strings.feedbackPlaceholder} multiline style={{ minHeight: 90, fontSize: 17, color: INK, textAlignVertical: 'top' }} />
              {feedbackState === 'sent' ? <Text style={typography.secondary}>{strings.feedbackSent}</Text> : null}
              {feedbackState === 'failed' ? <Text style={[typography.secondary, { color: DANGER }]}>{strings.noConnection}</Text> : null}
              <PrimaryButton label={strings.send} disabled={feedbackText.trim() === '' || feedbackState === 'sending'} onPress={() => void sendFeedback()} />
            </View>
          ) : null}
          <SettingsRow isFirst={false}><Text style={typography.body}>{strings.version}</Text><Text style={typography.secondary}>{Application.nativeApplicationVersion ?? ''}</Text></SettingsRow>
        </SettingsGroup>
      </View>
    </Sheet>
  );
};
