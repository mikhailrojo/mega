import TripActivity, { type TripActivityProps } from './TripActivity';

export { getActivityMinutesText } from './activity-minutes';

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

export const setTripActivityShown = async (props: TripActivityProps): Promise<undefined> => {
  try {
    const instances = TripActivity.getInstances();
    if (instances.length === 0) {
      TripActivity.start(props);
      return undefined;
    }
    await Promise.all(instances.map((instance) => instance.update(props)));
  } catch {
    return undefined;
  }
  return undefined;
};
