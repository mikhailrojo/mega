import TripActivity, { type TripActivityProps } from './TripActivity';
import { setRemoteActivityRequested } from './push-to-start';
import { setStoppedActivityProps } from '../../modules/trip-activity-guard';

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

export const setStoppedActivityShown = (props: TripActivityProps): undefined => setStoppedActivityProps(JSON.stringify(props));

export const setTripActivityEnded = async (): Promise<undefined> => {
  setStoppedActivityProps(null);
  try {
    await Promise.all(TripActivity.getInstances().map((instance) => instance.end('immediate')));
  } catch {
    return undefined;
  }
  return undefined;
};

export const setTripActivityShown = async (props: TripActivityProps, tripStartedAt: number): Promise<undefined> => {
  try {
    const instances = TripActivity.getInstances();
    if (instances.length > 0) {
      await Promise.all(instances.map((instance) => instance.update(props)));
      return undefined;
    }
  } catch {
    return undefined;
  }
  try {
    TripActivity.start(props);
  } catch {
    await setRemoteActivityRequested(tripStartedAt, props);
  }
  return undefined;
};
