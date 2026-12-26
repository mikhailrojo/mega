import { useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArchWindow } from '../components/ArchWindow';
import { PrimaryButton, TextButton } from '../components/Buttons';
import { NotificationPreview } from '../components/Previews';
import { WidgetScenePreview } from '../components/WidgetScenePreview';
import { StepDots } from '../components/StepDots';
import { WidgetSteps } from '../components/WidgetSteps';
import { COLORS, FONTS, SPACING } from '../constants/theme';
import { getVerdict } from '../forecast/verdict';
import { getWidgetProps } from '../widgets/widget-props';
import { APP_NAME, ONBOARDING_STEPS_COUNT, SAMPLE_NIGHTS, SAMPLE_PLACE_NAME, SAMPLE_PUSH_TIME } from '../constants/onboarding';
import { IS_IOS_WIDGET_GUIDE } from '../constants/platform';
import { requestLocationPermission } from '../location/user-location';
import { requestNotificationPermission } from '../notifications/notifications';
import { useI18n } from '../i18n/i18n-context';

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

const WELCOME_ARCH_WIDTH = 230;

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
  const { strings, locale } = useI18n();
  const { width: windowWidth } = useWindowDimensions();
  const sampleWidget = useMemo(
    () =>
      getWidgetProps({
        nights: SAMPLE_NIGHTS,
        verdict: getVerdict(SAMPLE_NIGHTS, { strings, locale, isSouthern: false }),
        placeName: SAMPLE_PLACE_NAME,
        locale,
      }),
    [strings, locale],
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [isWidgetHelpShown, setIsWidgetHelpShown] = useState(false);
  const goToNextStep = () => setStepIndex((currentIndex) => currentIndex + 1);

  if (stepIndex === 0) {
    return (
      <StepLayout
        stepIndex={0}
        visual={<ArchWindow nights={SAMPLE_NIGHTS} width={WELCOME_ARCH_WIDTH} />}
        title={strings.welcomeTitle}
        body={strings.welcomeBody}
        primaryLabel={strings.continue}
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
            <NotificationPreview title={strings.pushTonightTitle} body={`${strings.afterTime(SAMPLE_PUSH_TIME)} ${strings.lookNorth}`} />
            <NotificationPreview title={strings.pushNowTitle} body={`${strings.goOutside} ${strings.lookNorth}`} isFaded />
          </View>
        }
        title={strings.notifyTitle}
        body={strings.notifyBody}
        primaryLabel={strings.notifyMe}
        onPrimary={async () => {
          await requestNotificationPermission();
          goToNextStep();
        }}
        secondaryLabel={strings.notNow}
        onSecondary={goToNextStep}
      />
    );
  }
  const widgetPreview = <WidgetScenePreview widget={sampleWidget} size="medium" width={windowWidth - SPACING.screenHorizontal * 2} />;
  if (!IS_IOS_WIDGET_GUIDE) {
    return (
      <StepLayout
        stepIndex={2}
        visual={<View style={styles.previewStack}>{widgetPreview}</View>}
        title={strings.widgetTitle}
        body={strings.androidWidgetSteps(APP_NAME)}
        primaryLabel={strings.gotIt}
        onPrimary={onDone}
      />
    );
  }
  return (
    <StepLayout
      stepIndex={2}
      visual={
        <View style={styles.previewStack}>
          {isWidgetHelpShown ? (
            <WidgetSteps holdLabel={strings.stepHold} editLabel={strings.stepEdit} pickLabel={strings.stepPick(APP_NAME)} />
          ) : (
            widgetPreview
          )}
        </View>
      }
      title={strings.widgetTitle}
      body={strings.widgetBody}
      primaryLabel={isWidgetHelpShown ? strings.gotIt : strings.showMeHow}
      onPrimary={isWidgetHelpShown ? onDone : () => setIsWidgetHelpShown(true)}
      secondaryLabel={strings.later}
      onSecondary={onDone}
    />
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.ground, paddingHorizontal: SPACING.screenHorizontal },
  visual: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 44 },
  previewStack: { alignSelf: 'stretch', gap: 10 },
  copy: { alignItems: 'center', gap: 14 },
  title: { fontFamily: FONTS.display, fontSize: 46, lineHeight: 48, color: COLORS.ink, textAlign: 'center' },
  body: { fontFamily: FONTS.body, fontSize: 17, lineHeight: 25, color: COLORS.muted, textAlign: 'center', maxWidth: 300 },
  footer: { flex: 0.7, justifyContent: 'flex-end', gap: 22, paddingBottom: SPACING.screenBottom },
  buttons: { gap: 6 },
  secondarySpacer: { minHeight: 48 },
});
