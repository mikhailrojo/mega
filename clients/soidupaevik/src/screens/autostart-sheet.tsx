import { useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ANALYTICS_EVENTS, track } from '../analytics/track';
import { SettingsGroup, SettingsRow } from '../components/settings-rows';
import { SheetModal } from '../components/sheet-modal';
import { AUTOSTART_TRIGGERS, type AutostartTrigger } from '../i18n/strings';
import { useStrings } from '../i18n/strings-context';
import { COLORS, FONTS } from '../theme';

const SHORTCUTS_URL = 'shortcuts://';
const APP_ICON = require('../../assets/icon.png');
const PICTURE_COLORS = { background: '#F2F2F7', pillText: '#2F6FE8', pillBackground: '#E9F1FF', search: '#8E8E93' };
const BOLD_MARK = '**';

const StepText = ({ text }: { text: string }) => (
  <Text style={autostartStyles.stepText}>
    {text.split(BOLD_MARK).map((part, index) => (
      <Text key={index} style={index % 2 === 1 ? autostartStyles.strong : null}>{part}</Text>
    ))}
  </Text>
);

const openShortcuts = (trigger: AutostartTrigger): undefined => {
  track(ANALYTICS_EVENTS.shortcutGuideOpened, { trigger });
  void Linking.openURL(SHORTCUTS_URL);
  return undefined;
};

const AutomationPicture = () => {
  const { autostartLabels: labels } = useStrings();
  return (
    <View style={autostartStyles.picture}>
      <View style={[autostartStyles.card, autostartStyles.spread]}>
        <Text style={autostartStyles.cardTitle}>{labels.automation}</Text>
        <Text style={autostartStyles.plus}>+</Text>
      </View>
    </View>
  );
};

const TriggerPicture = ({ trigger }: { trigger: AutostartTrigger }) => {
  const { autostartLabels: labels } = useStrings();
  const names: Record<AutostartTrigger, string> = { carplay: 'CarPlay', bluetooth: 'Bluetooth', focus: labels.focusName };
  return (
    <View style={autostartStyles.picture}>
      <View style={autostartStyles.card}>
        <Text style={autostartStyles.cardTitle}>{names[trigger]}</Text>
        {trigger === 'bluetooth' ? <Text style={autostartStyles.pill}>{labels.yourCar}</Text> : null}
        <Text style={autostartStyles.pill}>{trigger === 'focus' ? labels.turnsOn : labels.connected}</Text>
      </View>
      <View style={[autostartStyles.card, autostartStyles.spread]}>
        <Text style={autostartStyles.cardText}>{labels.runImmediately}</Text>
        <Text style={autostartStyles.check}>✓</Text>
      </View>
    </View>
  );
};

const ActionPicture = () => {
  const { autostartLabels: labels } = useStrings();
  return (
    <View style={autostartStyles.picture}>
      <Text style={autostartStyles.search}>{labels.search}</Text>
      <View style={autostartStyles.card}>
        <Image source={APP_ICON} style={autostartStyles.icon} />
        <Text style={autostartStyles.cardTitle}>{labels.actionName}</Text>
      </View>
    </View>
  );
};

const AutostartSteps = ({ trigger }: { trigger: AutostartTrigger }) => {
  const strings = useStrings();
  const steps = [
    { text: strings.autostartAutomation, picture: <AutomationPicture /> },
    { text: strings.autostartChoose[trigger], picture: null },
    { text: strings.autostartRun[trigger], picture: <TriggerPicture trigger={trigger} /> },
    { text: strings.autostartAction, picture: <ActionPicture /> },
  ];
  return (
    <View>
      <Pressable accessibilityRole="link" onPress={() => openShortcuts(trigger)} style={[autostartStyles.step, autostartStyles.firstStep]}>
        <Text style={autostartStyles.stepNumber}>1</Text>
        <Text style={[autostartStyles.stepText, autostartStyles.stepLink]}>{strings.autostartOpenApp}</Text>
      </Pressable>
      {steps.map(({ text, picture }, index) => (
        <View key={text} style={autostartStyles.step}>
          <Text style={autostartStyles.stepNumber}>{index + 2}</Text>
          <View style={autostartStyles.stepBody}>
            <StepText text={text} />
            {picture}
          </View>
        </View>
      ))}
    </View>
  );
};

export const AutostartSheet = ({ onClose }: { onClose: () => void }) => {
  const strings = useStrings();
  const [trigger, setTrigger] = useState<AutostartTrigger | null>(null);
  const goBack = trigger === null ? onClose : () => setTrigger(null);
  return (
    <SheetModal onClose={onClose}>
      <ScrollView contentContainerStyle={autostartStyles.content}>
        <Pressable accessibilityRole="button" onPress={goBack} hitSlop={12} style={autostartStyles.back}>
          <Text style={autostartStyles.backText}>{`‹ ${trigger === null ? strings.settings : strings.autostartTitle}`}</Text>
        </Pressable>
        <Text style={autostartStyles.title}>{trigger === null ? strings.autostartTitle : strings.autostartNames[trigger]}</Text>
        {trigger === null ? (
          <SettingsGroup>
            {AUTOSTART_TRIGGERS.map((option) => (
              <SettingsRow key={option} label={strings.autostartNames[option]} value="›" onPress={() => setTrigger(option)} />
            ))}
          </SettingsGroup>
        ) : (
          <AutostartSteps trigger={trigger} />
        )}
      </ScrollView>
    </SheetModal>
  );
};

const autostartStyles = StyleSheet.create({
  content: { padding: 22, gap: 18, paddingBottom: 40 },
  back: { alignSelf: 'flex-start' },
  backText: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.muted },
  title: { fontFamily: FONTS.semibold, fontSize: 28, lineHeight: 34, color: COLORS.ink },
  step: { flexDirection: 'row', gap: 14, paddingVertical: 16, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: COLORS.line },
  firstStep: { borderTopWidth: 0 },
  stepNumber: { width: 16, fontFamily: FONTS.regular, fontSize: 17, lineHeight: 23, color: COLORS.faint },
  stepBody: { flex: 1, gap: 10 },
  stepText: { flexShrink: 1, fontFamily: FONTS.regular, fontSize: 17, lineHeight: 23, color: COLORS.ink },
  stepLink: { fontFamily: FONTS.semibold, color: COLORS.accent },
  strong: { fontFamily: FONTS.semibold },
  picture: { backgroundColor: PICTURE_COLORS.background, borderRadius: 12, padding: 8, gap: 6 },
  card: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 7, minHeight: 34, backgroundColor: COLORS.card, borderRadius: 9, paddingHorizontal: 10, paddingVertical: 6 },
  spread: { justifyContent: 'space-between' },
  cardTitle: { flexShrink: 1, fontFamily: FONTS.semibold, fontSize: 13, color: COLORS.ink },
  cardText: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.ink },
  plus: { fontFamily: FONTS.regular, fontSize: 20, lineHeight: 22, color: PICTURE_COLORS.pillText },
  check: { fontFamily: FONTS.semibold, fontSize: 14, color: PICTURE_COLORS.pillText },
  pill: { fontFamily: FONTS.medium, fontSize: 13, color: PICTURE_COLORS.pillText, backgroundColor: PICTURE_COLORS.pillBackground, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 1, overflow: 'hidden' },
  search: { fontFamily: FONTS.regular, fontSize: 13, color: PICTURE_COLORS.search, backgroundColor: COLORS.card, borderRadius: 9, paddingHorizontal: 10, paddingVertical: 7, overflow: 'hidden' },
  icon: { width: 20, height: 20, borderRadius: 5 },
});
