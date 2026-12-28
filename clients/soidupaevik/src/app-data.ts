import { setEventLogged } from './diagnostics/event-log';
import { setHomeWidgetMonthShown } from './home-widget/home-widget';
import { getIsNotificationGranted } from './notifications/notifications';
import { getTrips } from './storage/database';
import { getOdometer, getProfile, type Profile } from './storage/profile';
import { getDesiredLocationMode } from './tracking/location-mode';
import { getStoredLocationMode } from './tracking/location-mode-store';
import { setStandstillTripsClosed } from './tracking/standstill-check';
import { getAccessLevel, getIsTracking, setLocationModeStarted, setTrackingStopped, type AccessLevel } from './tracking/tracking';
import type { Trip } from './trips/trip';
import { getAutoTripState, getManualTripState, setMissingPlaceLabels } from './trips/trip-service';

export type StoredData = {
  trips: Trip[];
  profile: Profile;
  odometer: number;
};

export type SystemData = {
  accessLevel: AccessLevel;
  isNotificationGranted: boolean;
};

export type AppDataListener = {
  onStored: (stored: StoredData) => void;
  onSystem: (system: SystemData) => void;
  onStorageFailed: () => void;
};

const getStoredData = async (): Promise<StoredData> => ({ profile: await getProfile(), trips: await getTrips(), odometer: await getOdometer() });

const setTrackingAligned = async (accessLevel: AccessLevel): Promise<undefined> => {
  const manualState = await getManualTripState();
  const isManualTripActive = manualState !== null && manualState.endedAt === undefined;
  const isTripActive = isManualTripActive || (await getAutoTripState()) !== null;
  const desiredMode = getDesiredLocationMode(accessLevel === 'always', isTripActive);
  const isTracking = await getIsTracking();
  if (desiredMode === null) {
    return isTracking ? setTrackingStopped() : undefined;
  }
  if (isTracking && (await getStoredLocationMode())?.mode === desiredMode) {
    return undefined;
  }
  return setLocationModeStarted(desiredMode, isManualTripActive, 'app opened');
};

const setHomeWidgetRefreshed = async ({ trips, profile }: StoredData): Promise<undefined> => {
  const manualState = await getManualTripState();
  const isTripActive = (manualState !== null && manualState.endedAt === undefined) || (await getAutoTripState()) !== null;
  if (profile.isOnboarded && !isTripActive) {
    setHomeWidgetMonthShown(trips, profile, Date.now());
  }
  return undefined;
};

const setSystemRefreshed = async ({ onStored, onSystem }: AppDataListener): Promise<undefined> => {
  await setStandstillTripsClosed().catch(() => undefined);
  const accessLevel = await getAccessLevel();
  onSystem({ accessLevel, isNotificationGranted: await getIsNotificationGranted() });
  if ((await getProfile()).isOnboarded) {
    await setTrackingAligned(accessLevel).catch(() => setEventLogged('tracking could not be aligned on open'));
  }
  onStored(await getStoredData());
  await setMissingPlaceLabels().catch(() => undefined);
  const stored = await getStoredData();
  onStored(stored);
  return setHomeWidgetRefreshed(stored);
};

export const setAppDataRefreshed = async (listener: AppDataListener): Promise<undefined> => {
  try {
    listener.onStored(await getStoredData());
  } catch {
    listener.onStorageFailed();
    return undefined;
  }
  return setSystemRefreshed(listener).catch(() => undefined);
};
