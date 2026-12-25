import { useState } from 'react';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getSkyColors, getStars, getStarsOpacity, getSunElevation } from '../sky/sky-palette';
import { getLocalSunTimes } from '../sky/local-sun-times';
import { useTweenedTime } from '../sky/use-tweened-time';
import type { AlarmTime } from '../alarms/alarm-format';
import { SunHorizon } from './SunHorizon';

type SkyHeroProps = {
  time: AlarmTime;
  children: ReactNode;
};

const STAR_COUNT = 40;
const STARS = getStars(STAR_COUNT);
const PERCENT = 100;

export const SkyHero = ({ time, children }: SkyHeroProps) => {
  const [sunTimes] = useState(() => getLocalSunTimes(new Date()));
  const shownTime = useTweenedTime(time);
  const sunElevation = getSunElevation(shownTime, sunTimes);
  const starsOpacity = getStarsOpacity(sunElevation);
  return (
    <View>
      <LinearGradient colors={getSkyColors(shownTime, sunTimes)} style={StyleSheet.absoluteFill} />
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
      <SunHorizon elevation={sunElevation} />
    </View>
  );
};

const styles = StyleSheet.create({
  star: { position: 'absolute', backgroundColor: '#FFF8EC' },
});
