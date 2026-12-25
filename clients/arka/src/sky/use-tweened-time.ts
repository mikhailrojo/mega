import { useEffect, useRef, useState } from 'react';
import type { AlarmTime } from '../alarms/alarm-format';
import { getMinuteOfDay } from './sky-palette';
import { getEasedProgress, getTimeFromMinute, getTweenedMinute } from './sky-tween';

const TWEEN_DURATION_MS = 900;

export const useTweenedTime = (time: AlarmTime): AlarmTime => {
  const targetMinute = getMinuteOfDay(time);
  const [shownMinute, setShownMinute] = useState(targetMinute);
  const shownMinuteRef = useRef(targetMinute);

  useEffect(() => {
    const fromMinute = shownMinuteRef.current;
    const startedAt = Date.now();
    const setFrame = () => {
      const progress = Math.min(1, (Date.now() - startedAt) / TWEEN_DURATION_MS);
      const nextMinute = getTweenedMinute(fromMinute, targetMinute, getEasedProgress(progress));
      shownMinuteRef.current = nextMinute;
      setShownMinute(nextMinute);
      if (progress < 1) {
        frameId = requestAnimationFrame(setFrame);
      }
    };
    let frameId = requestAnimationFrame(setFrame);
    return () => cancelAnimationFrame(frameId);
  }, [targetMinute]);

  return getTimeFromMinute(shownMinute);
};
