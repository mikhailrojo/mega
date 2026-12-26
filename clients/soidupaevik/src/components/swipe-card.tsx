import { useMemo, useState } from 'react';
import { Animated, PanResponder, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';

import { getEuroText, getKmText, getTimeText } from '../format';
import { useStrings } from '../i18n/strings-context';
import { COLORS, FONTS } from '../theme';
import type { Trip } from '../trips/trip';
import { Button } from './ui';

type SwipeCardProps = {
  trip: Trip;
  ratePerKm: number;
  onClassify: (trip: Trip, isWork: boolean) => void;
};

const SWIPE_THRESHOLD = 90;
const MAX_DRAG = 160;

export const SwipeCard = ({ trip, ratePerKm, onClassify }: SwipeCardProps) => {
  const strings = useStrings();
  const [dragX] = useState(() => new Animated.Value(0));
  const panResponder = useMemo(
    () =>
      PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 8 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
      onPanResponderMove: (_, gesture) => dragX.setValue(Math.max(-MAX_DRAG, Math.min(MAX_DRAG, gesture.dx))),
      onPanResponderRelease: (_, gesture) => {
        Animated.spring(dragX, { toValue: 0, useNativeDriver: true }).start();
        if (Math.abs(gesture.dx) > SWIPE_THRESHOLD) {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onClassify(trip, gesture.dx > 0);
        }
      },
      onPanResponderTerminate: () => Animated.spring(dragX, { toValue: 0, useNativeDriver: true }).start(),
      }),
    [dragX, onClassify, trip],
  );
  const backgroundColor = dragX.interpolate({ inputRange: [-1, 0, 1], outputRange: [COLORS.personalSwipe, COLORS.green, COLORS.green] });
  const route = `${trip.startLabel || '…'} → ${trip.endLabel || '…'}`;
  return (
    <Animated.View style={[cardStyles.track, { backgroundColor }]}>
      <View style={cardStyles.labels}>
        <Text style={cardStyles.labelText}>{strings.work}</Text>
        <Text style={cardStyles.labelText}>{strings.personal}</Text>
      </View>
      <Animated.View {...panResponder.panHandlers} style={[cardStyles.card, { transform: [{ translateX: dragX }] }]}>
        <Text style={cardStyles.meta}>{`${strings.foundAutomatically} · ${getTimeText(trip.startedAt)}`}</Text>
        <Text style={cardStyles.route} numberOfLines={1}>
          {route}
        </Text>
        <Text style={cardStyles.meta}>{strings.ifWork(getKmText(trip.distanceKm), getEuroText(Math.round(trip.distanceKm * ratePerKm * 100) / 100))}</Text>
        <View style={cardStyles.buttons}>
          <View style={cardStyles.buttonCell}>
            <Button title={strings.work} variant="green" onPress={() => onClassify(trip, true)} />
          </View>
          <View style={cardStyles.buttonCell}>
            <Button title={strings.personal} variant="outline" onPress={() => onClassify(trip, false)} />
          </View>
        </View>
      </Animated.View>
    </Animated.View>
  );
};

const cardStyles = StyleSheet.create({
  track: { borderRadius: 18, overflow: 'hidden' },
  labels: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20 },
  labelText: { fontFamily: FONTS.semibold, fontSize: 15, color: COLORS.white },
  card: { backgroundColor: COLORS.card, borderRadius: 18, borderWidth: 1, borderColor: COLORS.line, padding: 16, gap: 6 },
  meta: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  route: { fontFamily: FONTS.medium, fontSize: 17, color: COLORS.ink },
  buttons: { flexDirection: 'row', gap: 8, marginTop: 6 },
  buttonCell: { flex: 1 },
});
