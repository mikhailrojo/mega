import { useEffect, useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import type { SFSymbol } from 'expo-symbols';

import { TerminationNotice } from '../../modules/termination-notice';
import { ANALYTICS_EVENTS, track } from '../analytics/track';
import { ArcGauge } from '../components/arc-gauge';
import { RoundButton } from '../components/round-button';
import { ScreenFrame } from '../components/screen-frame';
import { DEFAULT_SPEED_LIMIT_KMH, MAX_SPEED_LIMIT_KMH, MIN_SPEED_LIMIT_KMH, SPEED_LIMIT_STEP_KMH } from '../constants';
import { useSettings } from '../settings/settings-provider';
import { getSpeedLimit, setSpeedLimit } from '../speed-limit-storage';
import { FONTS } from '../theme/palettes';
import { getIsTracking, getMissingPermission, startTracking, stopTracking } from '../tracking';
import type { PermissionProblem } from '../tracking';

const ARROW_BUTTON_SIZE = 68;
const ICON_BUTTON_SIZE = 44;

type ArrowButtonProps = {
  symbol: SFSymbol;
  accessibilityLabel: string;
  isDisabled: boolean;
  onPress: () => void;
};

const ArrowButton = ({ symbol, accessibilityLabel, isDisabled, onPress }: ArrowButtonProps) => {
  const { palette } = useSettings();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => ({
        width: ARROW_BUTTON_SIZE,
        height: ARROW_BUTTON_SIZE,
        borderRadius: ARROW_BUTTON_SIZE / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: palette.control,
        opacity: isDisabled ? 0.4 : pressed ? 0.7 : 1,
      })}
    >
      <SymbolView name={symbol} size={26} weight="bold" tintColor={palette.text} />
    </Pressable>
  );
};

export const HomeScreen = ({ onOpenSettings }: { onOpenSettings: () => void }) => {
  const { palette, strings } = useSettings();
  const [limitKmh, setLimitKmh] = useState(DEFAULT_SPEED_LIMIT_KMH);
  const [isTracking, setIsTracking] = useState(false);
  const [permissionProblem, setPermissionProblem] = useState<PermissionProblem | undefined>(undefined);

  useEffect(() => {
    void getSpeedLimit().then(setLimitKmh);
    void getIsTracking().then(setIsTracking);
  }, []);

  useEffect(() => {
    if (isTracking) {
      TerminationNotice.setNotice(strings.stoppedTitle, strings.stoppedBody);
      return;
    }
    TerminationNotice.clearNotice();
  }, [isTracking, strings]);

  const changeLimit = (nextLimitKmh: number) => {
    setLimitKmh(nextLimitKmh);
    void setSpeedLimit(nextLimitKmh);
  };

  const toggleTracking = async () => {
    if (isTracking) {
      await stopTracking();
      setIsTracking(false);
      track(ANALYTICS_EVENTS.trackingStopped, { limitKmh });
      return;
    }
    const missingPermission = await getMissingPermission();
    setPermissionProblem(missingPermission);
    if (missingPermission) {
      track(ANALYTICS_EVENTS.permissionMissing, { permission: missingPermission });
      return;
    }
    await setSpeedLimit(limitKmh);
    await startTracking();
    setIsTracking(true);
    track(ANALYTICS_EVENTS.trackingStarted, { limitKmh });
  };

  return (
    <ScreenFrame
      header={
        <View style={{ width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ width: ICON_BUTTON_SIZE }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, backgroundColor: palette.control }}>
            <View
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: isTracking ? palette.accent : palette.muted,
                boxShadow: isTracking ? `0 0 10px ${palette.glow}` : undefined,
              }}
            />
            <Text style={{ fontFamily: FONTS.bold, fontSize: 14, color: palette.text }}>{isTracking ? strings.statusOn : strings.statusOff}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={strings.settings}
            onPress={onOpenSettings}
            style={{ width: ICON_BUTTON_SIZE, height: ICON_BUTTON_SIZE, alignItems: 'center', justifyContent: 'center' }}
          >
            <SymbolView name="gearshape.fill" size={24} tintColor={palette.muted} />
          </Pressable>
        </View>
      }
      footer={
        <RoundButton accessibilityLabel={isTracking ? strings.stop : strings.start} onPress={() => void toggleTracking()} isMuted={isTracking}>
          <Text style={{ fontFamily: FONTS.black, fontSize: 20, color: isTracking ? palette.background : palette.onAccent }}>
            {isTracking ? strings.stop : strings.start}
          </Text>
        </RoundButton>
      }
    >
      <View style={{ alignItems: 'center', gap: 40 }}>
        <ArcGauge limitKmh={limitKmh} />
        <View style={{ flexDirection: 'row', gap: 20 }}>
          <ArrowButton
            symbol="chevron.down"
            accessibilityLabel={strings.decreaseLimit}
            isDisabled={limitKmh - SPEED_LIMIT_STEP_KMH < MIN_SPEED_LIMIT_KMH}
            onPress={() => changeLimit(limitKmh - SPEED_LIMIT_STEP_KMH)}
          />
          <ArrowButton
            symbol="chevron.up"
            accessibilityLabel={strings.increaseLimit}
            isDisabled={limitKmh + SPEED_LIMIT_STEP_KMH > MAX_SPEED_LIMIT_KMH}
            onPress={() => changeLimit(limitKmh + SPEED_LIMIT_STEP_KMH)}
          />
        </View>
        {permissionProblem ? (
          <Pressable accessibilityRole="link" onPress={() => void Linking.openSettings()} style={{ maxWidth: 320 }}>
            <Text style={{ fontFamily: FONTS.bold, fontSize: 15, lineHeight: 21, textAlign: 'center', color: palette.accent }}>
              {strings.permissionProblems[permissionProblem]}
            </Text>
          </Pressable>
        ) : null}
        {isTracking && !permissionProblem ? (
          <Text style={{ maxWidth: 300, fontFamily: FONTS.semiBold, fontSize: 14, lineHeight: 20, textAlign: 'center', color: palette.muted }}>
            {strings.keepOpenHint}
          </Text>
        ) : null}
      </View>
    </ScreenFrame>
  );
};
