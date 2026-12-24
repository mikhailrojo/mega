import {
  EXPO_TOKEN_PREFIXES,
  MAX_LATITUDE,
  MAX_LONGITUDE,
  MIN_LATITUDE,
  MIN_LONGITUDE,
  PUSH_PLATFORMS,
  PUSH_TEXT_MAX_LENGTH,
} from './constants/push.constants.js';
import { PushErrorCode } from './constants/error-codes.js';
import type { PushSubscriptionInput, PushSubscriptionResult } from './domain/push.js';

type SubscriptionContext = {
  appId: string;
  deviceUuid: string;
};

type Coordinates = {
  latitude: number | null;
  longitude: number | null;
};

const getOptionalText = (value: unknown): string | null => {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmedValue = value.trim().slice(0, PUSH_TEXT_MAX_LENGTH);
  return trimmedValue === '' ? null : trimmedValue;
};

const getIsExpoToken = (value: unknown): value is string =>
  typeof value === 'string' && EXPO_TOKEN_PREFIXES.some((prefix) => value.startsWith(prefix)) && value.endsWith(']');

const getIsInRange = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;

const getCoordinates = (input: PushSubscriptionInput): Coordinates | undefined => {
  if (input.latitude === undefined && input.longitude === undefined) {
    return { latitude: null, longitude: null };
  }
  if (getIsInRange(input.latitude, MIN_LATITUDE, MAX_LATITUDE) && getIsInRange(input.longitude, MIN_LONGITUDE, MAX_LONGITUDE)) {
    return { latitude: input.latitude, longitude: input.longitude };
  }
  return undefined;
};

export const getPushSubscriptionResult = (input: PushSubscriptionInput, context: SubscriptionContext): PushSubscriptionResult => {
  if (!getIsExpoToken(input.pushToken)) {
    return { errorCode: PushErrorCode.PUSH_TOKEN_INVALID };
  }
  if (typeof input.platform !== 'string' || !PUSH_PLATFORMS.includes(input.platform)) {
    return { errorCode: PushErrorCode.PUSH_PLATFORM_INVALID };
  }
  const coordinates = getCoordinates(input);
  if (!coordinates) {
    return { errorCode: PushErrorCode.PUSH_LOCATION_INVALID };
  }
  return {
    entry: {
      appId: context.appId,
      deviceUuid: context.deviceUuid,
      pushToken: input.pushToken,
      platform: input.platform,
      locale: getOptionalText(input.locale),
      timeZone: getOptionalText(input.timeZone),
      ...coordinates,
    },
  };
};
