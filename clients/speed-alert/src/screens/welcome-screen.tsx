import { Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { ArcGauge } from '../components/arc-gauge';
import { RoundButton } from '../components/round-button';
import { ScreenFrame } from '../components/screen-frame';
import { StepDots } from '../components/step-dots';
import { useSettings } from '../settings/settings-provider';
import { FONTS } from '../theme/palettes';

const ILLUSTRATION_LIMIT_KMH = 90;

export const WelcomeScreen = ({ onNext }: { onNext: () => void }) => {
  const { palette, strings } = useSettings();
  return (
    <ScreenFrame
      header={<StepDots activeStep={0} />}
      footer={
        <RoundButton accessibilityLabel={strings.next} onPress={onNext}>
          <SymbolView name="arrow.right" size={34} weight="bold" tintColor={palette.onAccent} />
        </RoundButton>
      }
    >
      <View style={{ alignItems: 'center', gap: 44 }}>
        <ArcGauge valueKmh={ILLUSTRATION_LIMIT_KMH} caption={strings.speedUnit} isHighlighted={false} />
        <View style={{ alignItems: 'center', gap: 14, maxWidth: 320 }}>
          <Text accessibilityRole="header" style={{ fontFamily: FONTS.black, fontSize: 34, lineHeight: 38, textAlign: 'center', color: palette.text }}>
            {strings.welcomeTitle}
          </Text>
          <Text style={{ fontFamily: FONTS.semiBold, fontSize: 17, lineHeight: 25, textAlign: 'center', color: palette.muted }}>
            {strings.welcomeText}
          </Text>
        </View>
      </View>
    </ScreenFrame>
  );
};
