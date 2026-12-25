import { useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import type { NativeScrollEvent, NativeSyntheticEvent, ScrollViewInstance } from 'react-native';
import * as Haptics from 'expo-haptics';

import { MAX_SPEED_LIMIT_KMH, MIN_SPEED_LIMIT_KMH, SPEED_LIMIT_STEP_KMH } from '../constants';
import { useSettings } from '../settings/settings-provider';
import { FONTS } from '../theme/palettes';
import { getRulerOffset, getRulerValue, RULER_TICK_WIDTH, RULER_VALUES } from './limit-ruler-geometry';

const RULER_HEIGHT = 64;
const LABEL_EVERY_KMH = 10;
const MEDIUM_TICK_EVERY_KMH = 5;
const TICK_HEIGHTS = { large: 30, medium: 20, small: 12 };
const SCROLL_EVENT_THROTTLE_MS = 16;
const TICK_LABEL_WIDTH = 40;

type LimitRulerProps = {
  limitKmh: number;
  onChange: (limitKmh: number) => void;
};

const getTickHeight = (valueKmh: number): number => {
  if (valueKmh % LABEL_EVERY_KMH === 0) {
    return TICK_HEIGHTS.large;
  }
  if (valueKmh % MEDIUM_TICK_EVERY_KMH === 0) {
    return TICK_HEIGHTS.medium;
  }
  return TICK_HEIGHTS.small;
};

export const LimitRuler = ({ limitKmh, onChange }: LimitRulerProps) => {
  const { palette, strings } = useSettings();
  const [rulerWidth, setRulerWidth] = useState(0);
  const scrollViewRef = useRef<ScrollViewInstance>(null);
  const sidePadding = (rulerWidth - RULER_TICK_WIDTH) / 2;

  const changeLimit = (nextLimitKmh: number) => {
    if (nextLimitKmh === limitKmh) {
      return;
    }
    void Haptics.selectionAsync();
    onChange(nextLimitKmh);
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => changeLimit(getRulerValue(event.nativeEvent.contentOffset.x));

  const stepLimit = (stepKmh: number) => {
    const nextLimitKmh = Math.min(Math.max(limitKmh + stepKmh, MIN_SPEED_LIMIT_KMH), MAX_SPEED_LIMIT_KMH);
    scrollViewRef.current?.scrollTo({ x: getRulerOffset(nextLimitKmh), animated: true });
    changeLimit(nextLimitKmh);
  };

  return (
    <View style={{ width: '100%', alignItems: 'center', gap: 6 }}>
      <Text style={{ fontFamily: FONTS.extraBold, fontSize: 13, letterSpacing: 2, color: palette.muted }}>{strings.limit}</Text>
      <Text style={{ fontFamily: FONTS.black, fontSize: 34, color: palette.text, fontVariant: ['tabular-nums'] }}>{limitKmh}</Text>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={strings.limit}
        accessibilityValue={{ text: `${limitKmh} ${strings.speedUnit}` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(event) => stepLimit(event.nativeEvent.actionName === 'increment' ? SPEED_LIMIT_STEP_KMH : -SPEED_LIMIT_STEP_KMH)}
        onLayout={(event) => setRulerWidth(event.nativeEvent.layout.width)}
        style={{ width: '100%', height: RULER_HEIGHT }}
      >
        {rulerWidth > 0 ? (
          <ScrollView
            ref={scrollViewRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={RULER_TICK_WIDTH}
            decelerationRate="fast"
            contentOffset={{ x: getRulerOffset(limitKmh), y: 0 }}
            contentContainerStyle={{ paddingHorizontal: sidePadding }}
            onScroll={handleScroll}
            scrollEventThrottle={SCROLL_EVENT_THROTTLE_MS}
          >
            {RULER_VALUES.map((valueKmh) => (
              <View key={valueKmh} style={{ width: RULER_TICK_WIDTH, height: RULER_HEIGHT, alignItems: 'center' }}>
                <View style={{ width: 2, height: getTickHeight(valueKmh), borderRadius: 1, backgroundColor: palette.muted }} />
                {valueKmh % LABEL_EVERY_KMH === 0 ? (
                  <Text numberOfLines={1} style={{ position: 'absolute', top: TICK_HEIGHTS.large + 6, left: (RULER_TICK_WIDTH - TICK_LABEL_WIDTH) / 2, width: TICK_LABEL_WIDTH, textAlign: 'center', fontFamily: FONTS.bold, fontSize: 12, color: palette.muted }}>
                    {valueKmh}
                  </Text>
                ) : null}
              </View>
            ))}
          </ScrollView>
        ) : null}
        <View
          pointerEvents="none"
          style={{ position: 'absolute', top: 0, left: rulerWidth / 2 - 2, width: 4, height: TICK_HEIGHTS.large + 6, borderRadius: 2, backgroundColor: palette.accent }}
        />
      </View>
    </View>
  );
};
