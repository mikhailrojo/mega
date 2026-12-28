import { useMemo, useState, type ReactNode } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';

import { COLORS, FONTS } from '../theme';

type SwipeRowProps = {
  children: ReactNode;
  rightSwipeLabel: string;
  leftSwipeLabel: string;
  onRightSwipe: () => void;
  onLeftSwipe: () => void;
  onPress: () => void;
};

const SWIPE_THRESHOLD = 90;
const MAX_DRAG = 140;
const MIN_HORIZONTAL_MOVE = 10;

export const SwipeRow = ({ children, rightSwipeLabel, leftSwipeLabel, onRightSwipe, onLeftSwipe, onPress }: SwipeRowProps) => {
  const [dragX] = useState(() => new Animated.Value(0));
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > MIN_HORIZONTAL_MOVE && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 2,
        onPanResponderMove: (_, gesture) => dragX.setValue(Math.max(-MAX_DRAG, Math.min(MAX_DRAG, gesture.dx))),
        onPanResponderRelease: (_, gesture) => {
          Animated.spring(dragX, { toValue: 0, useNativeDriver: true }).start();
          if (gesture.dx > SWIPE_THRESHOLD) {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onRightSwipe();
          }
          if (gesture.dx < -SWIPE_THRESHOLD) {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onLeftSwipe();
          }
        },
        onPanResponderTerminate: () => Animated.spring(dragX, { toValue: 0, useNativeDriver: true }).start(),
      }),
    [dragX, onLeftSwipe, onRightSwipe],
  );
  return (
    <View style={rowStyles.track}>
      <View style={rowStyles.actions}>
        <View style={[rowStyles.action, rowStyles.rightSwipeAction]}>
          <Text style={rowStyles.actionText}>{rightSwipeLabel}</Text>
        </View>
        <View style={[rowStyles.action, rowStyles.leftSwipeAction]}>
          <Text style={[rowStyles.actionText, rowStyles.leftSwipeText]}>{leftSwipeLabel}</Text>
        </View>
      </View>
      <Animated.View {...panResponder.panHandlers} style={{ transform: [{ translateX: dragX }] }}>
        <Pressable accessibilityRole="button" onPress={onPress} style={rowStyles.content}>
          {children}
        </Pressable>
      </Animated.View>
    </View>
  );
};

const rowStyles = StyleSheet.create({
  track: { overflow: 'hidden' },
  actions: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, flexDirection: 'row' },
  action: { flex: 1, justifyContent: 'center', paddingHorizontal: 16 },
  rightSwipeAction: { backgroundColor: COLORS.danger, alignItems: 'flex-start' },
  leftSwipeAction: { backgroundColor: COLORS.chip, alignItems: 'flex-end' },
  actionText: { fontFamily: FONTS.semibold, fontSize: 14, color: COLORS.white },
  leftSwipeText: { color: COLORS.ink },
  content: { backgroundColor: COLORS.background },
});
