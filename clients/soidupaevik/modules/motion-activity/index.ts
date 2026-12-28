import { requireOptionalNativeModule } from 'expo';

export type MotionAuthorization = 'authorized' | 'denied' | 'restricted' | 'notDetermined' | 'unavailable';

export type MotionActivityRecord = {
  startedAt: number;
  automotive: boolean;
  cycling: boolean;
  walking: boolean;
  running: boolean;
  stationary: boolean;
  unknown: boolean;
  confidence: number;
};

type MotionActivityNativeModule = {
  getAuthorizationStatus(): MotionAuthorization;
  requestAuthorization(): Promise<MotionAuthorization>;
  getActivities(fromMilliseconds: number, toMilliseconds: number): Promise<MotionActivityRecord[]>;
};

const motionActivity = requireOptionalNativeModule<MotionActivityNativeModule>('MotionActivity');

export const getMotionAuthorization = (): MotionAuthorization => motionActivity?.getAuthorizationStatus() ?? 'unavailable';

export const getRequestedMotionAuthorization = async (): Promise<MotionAuthorization> => {
  if (motionActivity === null) {
    return 'unavailable';
  }
  try {
    return await motionActivity.requestAuthorization();
  } catch {
    return 'unavailable';
  }
};

export const getMotionActivities = async (from: number, to: number): Promise<MotionActivityRecord[]> => {
  if (motionActivity === null) {
    return [];
  }
  try {
    return await motionActivity.getActivities(from, to);
  } catch {
    return [];
  }
};
