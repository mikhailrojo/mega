import { NativeModule, requireOptionalNativeModule } from 'expo';

export type CarConnectionChange = {
  isConnected: boolean;
};

type CarConnectionEvents = {
  onCarConnectionChange: (change: CarConnectionChange) => void;
};

declare class CarConnectionNativeModule extends NativeModule<CarConnectionEvents> {
  getIsCarConnected(): boolean;
}

const carConnection = requireOptionalNativeModule<CarConnectionNativeModule>('CarConnection');

export const getIsCarConnected = (): boolean => carConnection?.getIsCarConnected() ?? false;

export const addCarConnectionListener = (listener: (change: CarConnectionChange) => void): (() => void) => {
  const subscription = carConnection?.addListener('onCarConnectionChange', listener);
  return () => subscription?.remove();
};
