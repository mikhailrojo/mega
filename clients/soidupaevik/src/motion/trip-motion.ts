import type { MotionActivityRecord } from '../../modules/motion-activity';

export type TripMotion = 'car' | 'bicycle' | 'foot' | 'unknown';

type MotionCategory = Exclude<TripMotion, 'unknown'>;

type MotionDurations = Record<MotionCategory, number>;

const MIN_CONFIDENCE = 1;
const CAR_SHARE_THRESHOLD = 0.5;
const EMPTY_DURATIONS: MotionDurations = { car: 0, bicycle: 0, foot: 0 };

const getCategory = (activity: MotionActivityRecord): MotionCategory | null => {
  if (activity.confidence < MIN_CONFIDENCE) {
    return null;
  }
  if (activity.automotive) {
    return 'car';
  }
  if (activity.cycling) {
    return 'bicycle';
  }
  if (activity.walking || activity.running) {
    return 'foot';
  }
  return null;
};

const getDurations = (activities: MotionActivityRecord[], from: number, to: number): MotionDurations =>
  activities.reduce<MotionDurations>((durations, activity, index) => {
    const category = getCategory(activity);
    if (category === null) {
      return durations;
    }
    const segmentStart = Math.max(activity.startedAt, from);
    const segmentEnd = Math.min(activities.at(index + 1)?.startedAt ?? to, to);
    const duration = Math.max(0, segmentEnd - segmentStart);
    return { ...durations, [category]: durations[category] + duration };
  }, EMPTY_DURATIONS);

export const getTripMotion = (activities: MotionActivityRecord[], from: number, to: number): TripMotion => {
  const durations = getDurations(
    [...activities].sort((left, right) => left.startedAt - right.startedAt),
    from,
    to,
  );
  const total = durations.car + durations.bicycle + durations.foot;
  if (total === 0) {
    return 'unknown';
  }
  if (durations.car / total >= CAR_SHARE_THRESHOLD) {
    return 'car';
  }
  return durations.bicycle >= durations.foot ? 'bicycle' : 'foot';
};
