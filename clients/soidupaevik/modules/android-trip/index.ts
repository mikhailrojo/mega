import { NativeModule, requireOptionalNativeModule } from 'expo';

export type TripNotificationContent = {
  title: string;
  text: string;
  chipText: string;
  startedAt: number;
  taskName: string;
};

declare class AndroidTripNativeModule extends NativeModule {
  setTripNotificationShown(title: string, text: string, chipText: string, startedAt: number, taskName: string): void;
  setTripNotificationHidden(): void;
  getIsLiveUpdateAllowed(): boolean;
  getIsIgnoringBatteryOptimizations(): boolean;
  setBatterySettingsOpened(): void;
  getManufacturer(): string;
}

const androidTrip = requireOptionalNativeModule<AndroidTripNativeModule>('AndroidTrip');

export const setTripNotificationShown = (content: TripNotificationContent): undefined => {
  androidTrip?.setTripNotificationShown(content.title, content.text, content.chipText, content.startedAt, content.taskName);
  return undefined;
};

export const setTripNotificationHidden = (): undefined => {
  androidTrip?.setTripNotificationHidden();
  return undefined;
};

export const getIsLiveUpdateAllowed = (): boolean => androidTrip?.getIsLiveUpdateAllowed() ?? false;

export const getIsBatteryOptimizationSupported = (): boolean => androidTrip !== null;

export const getIsIgnoringBatteryOptimizations = (): boolean => androidTrip?.getIsIgnoringBatteryOptimizations() ?? false;

export const setBatterySettingsOpened = (): undefined => {
  androidTrip?.setBatterySettingsOpened();
  return undefined;
};

export const getManufacturer = (): string => androidTrip?.getManufacturer() ?? '';
