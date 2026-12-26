import TripActivity, { type TripActivityProps } from './TripActivity';

const MS_PER_MINUTE = 60000;

export const getActivityMinutesText = (startedAt: number, now: number, minutesLabel: string): string =>
  `${Math.max(0, Math.round((now - startedAt) / MS_PER_MINUTE))} ${minutesLabel}`;

export const setTripActivityStarted = (props: TripActivityProps): undefined => {
  try {
    TripActivity.getInstances().forEach((instance) => void instance.end('immediate'));
    TripActivity.start(props);
  } catch {
    return undefined;
  }
  return undefined;
};

export const setTripActivityProps = async (props: TripActivityProps): Promise<undefined> => {
  try {
    await Promise.all(TripActivity.getInstances().map((instance) => instance.update(props)));
  } catch {
    return undefined;
  }
  return undefined;
};

export const setTripActivityEnded = async (): Promise<undefined> => {
  try {
    await Promise.all(TripActivity.getInstances().map((instance) => instance.end('immediate')));
  } catch {
    return undefined;
  }
  return undefined;
};
