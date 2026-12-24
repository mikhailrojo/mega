import { Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import type { SFSymbol } from 'expo-symbols';

import { RoundButton } from '../components/round-button';
import { ScreenFrame } from '../components/screen-frame';
import { StepDots } from '../components/step-dots';
import { useSettings } from '../settings/settings-provider';
import { FONTS } from '../theme/palettes';

const PERMISSION_ICON_SIZE = 108;

type PermissionIconProps = {
  symbol: SFSymbol;
  label: string;
  isAccent: boolean;
};

const PermissionIcon = ({ symbol, label, isAccent }: PermissionIconProps) => {
  const { palette } = useSettings();
  return (
    <View style={{ alignItems: 'center', gap: 14 }}>
      <View
        style={{
          width: PERMISSION_ICON_SIZE,
          height: PERMISSION_ICON_SIZE,
          borderRadius: PERMISSION_ICON_SIZE / 2,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: isAccent ? palette.accent : palette.control,
          boxShadow: isAccent ? `0 14px 34px ${palette.glow}` : undefined,
        }}
      >
        <SymbolView name={symbol} size={44} tintColor={isAccent ? palette.onAccent : palette.text} />
      </View>
      <Text style={{ fontFamily: FONTS.extraBold, fontSize: 15, color: palette.text }}>{label}</Text>
    </View>
  );
};

export const PermissionsScreen = ({ onAllow }: { onAllow: () => void }) => {
  const { palette, strings } = useSettings();
  return (
    <ScreenFrame
      header={<StepDots activeStep={1} />}
      footer={
        <RoundButton accessibilityLabel={strings.allow} onPress={onAllow}>
          <SymbolView name="checkmark" size={36} weight="bold" tintColor={palette.onAccent} />
        </RoundButton>
      }
    >
      <View style={{ alignItems: 'center', gap: 44 }}>
        <View style={{ flexDirection: 'row', gap: 24, height: 240, alignItems: 'center' }}>
          <PermissionIcon symbol="location.fill" label={strings.location} isAccent />
          <PermissionIcon symbol="bell.fill" label={strings.notifications} isAccent={false} />
        </View>
        <View style={{ alignItems: 'center', gap: 14, maxWidth: 320 }}>
          <Text accessibilityRole="header" style={{ fontFamily: FONTS.black, fontSize: 34, lineHeight: 38, textAlign: 'center', color: palette.text }}>
            {strings.permissionsTitle}
          </Text>
          <Text style={{ fontFamily: FONTS.semiBold, fontSize: 17, lineHeight: 25, textAlign: 'center', color: palette.muted }}>
            {strings.permissionsText}
          </Text>
        </View>
      </View>
    </ScreenFrame>
  );
};
