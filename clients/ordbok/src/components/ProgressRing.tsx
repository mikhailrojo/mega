import React, { useEffect } from 'react';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const PROGRESS_DURATION_MS = 300;
const FULL_TURN_DEGREES = -90;

type ProgressRingProps = {
  progress: number;
  size: number;
  strokeWidth: number;
  color: string;
  trackColor: string;
};

export const ProgressRing = ({
  progress,
  size,
  strokeWidth,
  color,
  trackColor,
}: ProgressRingProps) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const animatedProgress = useSharedValue(progress);

  useEffect(() => {
    animatedProgress.set(
      withTiming(progress, {
        duration: PROGRESS_DURATION_MS,
        easing: Easing.linear,
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [animatedProgress, progress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset:
      circumference * (1 - Math.min(1, Math.max(0, animatedProgress.get()))),
  }));

  return (
    <Svg
      width={size}
      height={size}
      style={{ transform: [{ rotate: `${FULL_TURN_DEGREES}deg` }] }}
    >
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={trackColor}
        strokeWidth={strokeWidth}
        fill="none"
      />
      <AnimatedCircle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        animatedProps={animatedProps}
        fill="none"
      />
    </Svg>
  );
};
