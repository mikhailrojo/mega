import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Orb } from '../components/Orb';
import { PrimaryButton, TextButton } from '../components/Buttons';
import { NotificationPreview, WidgetPreview } from '../components/Previews';
import { StepDots } from '../components/StepDots';
import { STRINGS, getAfterTimeText } from '../constants/strings';
import { COLORS, FONTS, SPACING } from '../constants/theme';
import { ONBOARDING_STEPS_COUNT, SAMPLE_NIGHTS, SAMPLE_PLACE_NAME, SAMPLE_PUSH_TIME } from '../constants/onboarding';
import { requestLocationPermission } from '../location/user-location';
import { requestNotificationPermission } from '../notifications/notifications';

type OnboardingScreenProps = {
  onDone: () => void;
};

type StepLayoutProps = {
  stepIndex: number;
  visual: ReactNode;
  title: string;
  body: string;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
};

const WELCOME_ORB_SIZE = 260;

const StepLayout = ({ stepIndex, visual, title, body, primaryLabel, onPrimary, secondaryLabel, onSecondary }: StepLayoutProps) => (
  <SafeAreaView style={styles.safeArea}>
    <View style={styles.visual}>{visual}</View>
    <View style={styles.copy}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.body}>{body}</Text>
    </View>
    <View style={styles.footer}>
      <StepDots count={ONBOARDING_STEPS_COUNT} activeIndex={stepIndex} />
      <View style={styles.buttons}>
        <PrimaryButton label={primaryLabel} onPress={onPrimary} />
        {secondaryLabel && onSecondary ? <TextButton label={secondaryLabel} onPress={onSecondary} /> : <View style={styles.secondarySpacer} />}
      </View>
    </View>
  </SafeAreaView>
);

export const OnboardingScreen = ({ onDone }: OnboardingScreenProps) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [isWidgetHelpShown, setIsWidgetHelpShown] = useState(false);
  const goToNextStep = () => setStepIndex((currentIndex) => currentIndex + 1);

  if (stepIndex === 0) {
    return (
      <StepLayout
        stepIndex={0}
        visual={<Orb size={WELCOME_ORB_SIZE} isBreathing />}
        title={STRINGS.welcomeTitle}
        body={STRINGS.welcomeBody}
        primaryLabel={STRINGS.continue}
        onPrimary={async () => {
          await requestLocationPermission();
          goToNextStep();
        }}
      />
    );
  }
  if (stepIndex === 1) {
    return (
      <StepLayout
        stepIndex={1}
        visual={
          <View style={styles.previewStack}>
            <NotificationPreview title={STRINGS.pushTonightTitle} body={getAfterTimeText(SAMPLE_PUSH_TIME)} />
            <NotificationPreview title={STRINGS.pushNowTitle} body={STRINGS.pushNowBody} isFaded />
          </View>
        }
        title={STRINGS.notifyTitle}
        body={STRINGS.notifyBody}
        primaryLabel={STRINGS.notifyMe}
        onPrimary={async () => {
          await requestNotificationPermission();
          goToNextStep();
        }}
        secondaryLabel={STRINGS.notNow}
        onSecondary={goToNextStep}
      />
    );
  }
  return (
    <StepLayout
      stepIndex={2}
      visual={
        <View style={styles.previewStack}>
          <WidgetPreview title={STRINGS.likelyTonight} placeName={SAMPLE_PLACE_NAME} nights={SAMPLE_NIGHTS} />
        </View>
      }
      title={STRINGS.widgetTitle}
      body={isWidgetHelpShown ? STRINGS.widgetSteps : STRINGS.widgetBody}
      primaryLabel={isWidgetHelpShown ? STRINGS.gotIt : STRINGS.showMeHow}
      onPrimary={isWidgetHelpShown ? onDone : () => setIsWidgetHelpShown(true)}
      secondaryLabel={STRINGS.later}
      onSecondary={onDone}
    />
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.ground, paddingHorizontal: SPACING.screenHorizontal },
  visual: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 48 },
  previewStack: { alignSelf: 'stretch', gap: 10 },
  copy: { alignItems: 'center', gap: 14 },
  title: { fontFamily: FONTS.display, fontSize: 46, lineHeight: 48, color: COLORS.ink, textAlign: 'center' },
  body: { fontFamily: FONTS.body, fontSize: 17, lineHeight: 25, color: COLORS.muted, textAlign: 'center', maxWidth: 300 },
  footer: { flex: 0.8, justifyContent: 'flex-end', gap: 22, paddingBottom: SPACING.screenBottom },
  buttons: { gap: 6 },
  secondarySpacer: { minHeight: 48 },
});
