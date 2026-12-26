import { useEffect, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';

import { COUNTDOWN_MS, COUNTDOWN_STEPS, METERS_PER_SECOND_TO_KMH } from './constants';
import type { Run } from './storage';

const COUNTDOWN_STEP_COUNT = COUNTDOWN_STEPS.length + 1;

export type SprintPhase = 'idle' | 'countdown' | 'running' | 'denied';

type LivePoint = { latitude: number; longitude: number; timestamp: number };

type LiveState = {
  startedAt: number;
  samples: number[];
  top: number;
  smoothed: number;
  previous: LivePoint | null;
  slowSince: number;
  running: boolean;
};

const INITIAL_LIVE_STATE: LiveState = { startedAt: 0, samples: [0], top: 0, smoothed: 0, previous: null, slowSince: 0, running: false };

const GPS_INTERVAL_MS = 250;
const CLOCK_INTERVAL_MS = 100;
const SMOOTHING = 0.5;
const MOVING_SPEED_KMH = 6;
const STOPPED_SPEED_KMH = 3;
const STOPPED_FINISH_MS = 2500;
const MAX_RUN_MS = 60000;
const EARTH_RADIUS_METERS = 6371000;

type Coordinates = { latitude: number; longitude: number };

const getDistanceMeters = (from: Coordinates, to: Coordinates): number => {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = toRadians(to.latitude - from.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const haversine = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(toRadians(from.latitude)) * Math.cos(toRadians(to.latitude)) * Math.sin(longitudeDelta / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(haversine));
};

const getRawSpeedKmh = (location: Location.LocationObject, previous: LivePoint | null): number => {
  const reported = location.coords.speed;
  if (reported !== null && reported >= 0) {
    return reported * METERS_PER_SECOND_TO_KMH;
  }
  if (!previous) {
    return 0;
  }
  const seconds = (location.timestamp - previous.timestamp) / 1000;
  return seconds > 0 ? (getDistanceMeters(previous, location.coords) / seconds) * METERS_PER_SECOND_TO_KMH : 0;
};

export const useSprint = (onFinish: (run: Run) => void) => {
  const [phase, setPhase] = useState<SprintPhase>('idle');
  const [countdownIndex, setCountdownIndex] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [top, setTop] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const subscription = useRef<Location.LocationSubscription | null>(null);
  const timers = useRef<ReturnType<typeof setInterval>[]>([]);
  const live = useRef<LiveState>(INITIAL_LIVE_STATE);

  const stopAll = () => {
    timers.current.forEach((timer) => clearInterval(timer));
    timers.current = [];
    subscription.current?.remove();
    subscription.current = null;
    live.current.running = false;
  };

  useEffect(() => stopAll, []);

  const finish = () => {
    if (!live.current.running) {
      return;
    }
    const duration = (Date.now() - live.current.startedAt) / 1000;
    const run: Run = { id: String(Date.now()), at: Date.now(), top: live.current.top, duration, samples: [...live.current.samples, live.current.smoothed] };
    stopAll();
    setPhase('idle');
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onFinish(run);
  };

  const handleLocation = (location: Location.LocationObject) => {
    const state = live.current;
    const raw = getRawSpeedKmh(location, state.previous);
    state.previous = { latitude: location.coords.latitude, longitude: location.coords.longitude, timestamp: location.timestamp };
    if (!state.running) {
      return;
    }
    state.smoothed = state.smoothed + SMOOTHING * (raw - state.smoothed);
    state.top = Math.max(state.top, state.smoothed);
    state.samples = [...state.samples, state.smoothed];
    setSpeed(state.smoothed);
    setTop(state.top);
    const isSlow = state.top >= MOVING_SPEED_KMH && state.smoothed < STOPPED_SPEED_KMH;
    state.slowSince = isSlow ? state.slowSince || Date.now() : 0;
    if (isSlow && Date.now() - state.slowSince > STOPPED_FINISH_MS) {
      finish();
    }
  };

  const beginRun = () => {
    live.current = { ...live.current, startedAt: Date.now(), samples: [0], top: 0, smoothed: 0, slowSince: 0, running: true };
    setSpeed(0);
    setTop(0);
    setElapsed(0);
    setPhase('running');
    timers.current = [...timers.current, setInterval(() => {
      const runMs = Date.now() - live.current.startedAt;
      setElapsed(runMs / 1000);
      if (runMs > MAX_RUN_MS) {
        finish();
      }
    }, CLOCK_INTERVAL_MS)];
  };

  const start = async () => {
    stopAll();
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) {
      setPhase('denied');
      return;
    }
    subscription.current = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.BestForNavigation, timeInterval: GPS_INTERVAL_MS, distanceInterval: 0 },
      handleLocation,
    );
    setCountdownIndex(0);
    setPhase('countdown');
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const startedAt = Date.now();
    const countdownTimer = setInterval(() => {
      const index = Math.floor((Date.now() - startedAt) / COUNTDOWN_MS);
      if (index >= COUNTDOWN_STEP_COUNT) {
        clearInterval(countdownTimer);
        beginRun();
        return;
      }
      setCountdownIndex((previousIndex) => {
        if (previousIndex !== index) {
          void Haptics.impactAsync(index === COUNTDOWN_STEP_COUNT - 1 ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Medium);
        }
        return index;
      });
    }, 50);
    timers.current = [...timers.current, countdownTimer];
  };

  const cancel = () => {
    stopAll();
    setPhase('idle');
  };

  return { phase, countdownIndex, speed, top, elapsed, start, finish, cancel };
};
