import { requireOptionalNativeModule } from 'expo';

type TripActivityGuardNativeModule = {
  setStoppedProps(props: string | null): void;
};

const tripActivityGuard = requireOptionalNativeModule<TripActivityGuardNativeModule>('TripActivityGuard');

export const setStoppedActivityProps = (props: string | null): undefined => {
  tripActivityGuard?.setStoppedProps(props);
  return undefined;
};
