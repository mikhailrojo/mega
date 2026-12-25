import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import type { GestureResponderEvent } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import {
  getMinuteOfDay,
  getSkyColors,
  getStars,
  getStarsOpacity,
  getSunDayShare,
  getSunElevation,
  getTimeFromSunDayShare,
} from '../sky/sky-palette';
import { getLocalSunTimes } from '../sky/local-sun-times';
import type { AlarmTime } from '../alarms/alarm-format';
import { MINUTE_STEP } from '../constants';
import { SunHorizon } from './SunHorizon';

type SkyHeroProps = {
  time: AlarmTime;
  onChange: (time: AlarmTime) => void;
  onDragChange: (isDragging: boolean) => void;
  children: ReactNode;
};

const STAR_COUNT = 40;
const STARS = getStars(STAR_COUNT);
const PERCENT = 100;
const DRAG_START_PIXELS = 6;

type TouchPoint = { pageX: number; pageY: number };

const getIsHorizontalDrag = (touchStart: TouchPoint, { pageX, pageY }: TouchPoint): boolean => {
  const horizontalDistance = Math.abs(pageX - touchStart.pageX);
  return horizontalDistance > DRAG_START_PIXELS && horizontalDistance > Math.abs(pageY - touchStart.pageY);
};

export const SkyHero = ({ time, onChange, onDragChange, children }: SkyHeroProps) => {
  const { width } = useWindowDimensions();
  const [sunTimes] = useState(() => getLocalSunTimes(new Date()));
  const sunElevation = getSunElevation(time, sunTimes);
  const starsOpacity = getStarsOpacity(sunElevation);
  const touchStartRef = useRef<TouchPoint>({ pageX: 0, pageY: 0 });

  const handleTouchStart = (event: GestureResponderEvent) => {
    touchStartRef.current = { pageX: event.nativeEvent.pageX, pageY: event.nativeEvent.pageY };
  };

  const handleDragMove = (event: GestureResponderEvent) => {
    const nextTime = getTimeFromSunDayShare(event.nativeEvent.pageX / width, sunTimes, MINUTE_STEP);
    if (getMinuteOfDay(nextTime) !== getMinuteOfDay(time)) {
      onChange(nextTime);
      void Haptics.selectionAsync();
    }
  };

  return (
    <View
      onTouchStart={handleTouchStart}
      onMoveShouldSetResponder={(event) => getIsHorizontalDrag(touchStartRef.current, event.nativeEvent)}
      onResponderTerminationRequest={() => false}
      onResponderGrant={() => onDragChange(true)}
      onResponderMove={handleDragMove}
      onResponderRelease={() => onDragChange(false)}
      onResponderTerminate={() => onDragChange(false)}
    >
      <LinearGradient colors={getSkyColors(time, sunTimes)} style={StyleSheet.absoluteFill} />
      {starsOpacity > 0 && (
        <View style={[StyleSheet.absoluteFill, { opacity: starsOpacity }]} pointerEvents="none">
          {STARS.map((star, starIndex) => (
            <View
              key={starIndex}
              style={[
                styles.star,
                {
                  left: `${star.x * PERCENT}%`,
                  top: `${star.y * PERCENT * 0.8}%`,
                  width: star.size,
                  height: star.size,
                  borderRadius: star.size / 2,
                },
              ]}
            />
          ))}
        </View>
      )}
      {children}
      <SunHorizon elevation={sunElevation} dayShare={getSunDayShare(time, sunTimes)} />
    </View>
  );
};

const styles = StyleSheet.create({
  star: { position: 'absolute', backgroundColor: '#FFF8EC' },
});
