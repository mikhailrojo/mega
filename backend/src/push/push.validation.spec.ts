import { describe, expect, it } from 'vitest';
import { getPushSubscriptionResult } from './push.validation.js';
import { PushErrorCode } from './constants/error-codes.js';

const CONTEXT = { appId: 'virmalised', deviceUuid: 'device-1' };
const VALID_INPUT = {
  pushToken: 'ExponentPushToken[abc123]',
  platform: 'ios',
  locale: 'et-EE',
  timeZone: 'Europe/Tallinn',
  latitude: 59.44,
  longitude: 24.75,
};

describe('getPushSubscriptionResult', () => {
  it('accepts an Expo token with a location', () => {
    expect(getPushSubscriptionResult(VALID_INPUT, CONTEXT)).toEqual({ entry: { ...CONTEXT, ...VALID_INPUT } });
  });

  it('accepts a subscription without a location for apps that do not need one', () => {
    const { latitude: _latitude, longitude: _longitude, ...inputWithoutLocation } = VALID_INPUT;
    expect(getPushSubscriptionResult(inputWithoutLocation, CONTEXT)).toEqual({
      entry: { ...CONTEXT, ...inputWithoutLocation, latitude: null, longitude: null },
    });
  });

  it('rejects anything that is not an Expo token', () => {
    expect(getPushSubscriptionResult({ ...VALID_INPUT, pushToken: 'abc' }, CONTEXT)).toEqual({ errorCode: PushErrorCode.PUSH_TOKEN_INVALID });
  });

  it('rejects unknown platforms and broken coordinates', () => {
    expect(getPushSubscriptionResult({ ...VALID_INPUT, platform: 'web' }, CONTEXT)).toEqual({ errorCode: PushErrorCode.PUSH_PLATFORM_INVALID });
    expect(getPushSubscriptionResult({ ...VALID_INPUT, latitude: 120 }, CONTEXT)).toEqual({ errorCode: PushErrorCode.PUSH_LOCATION_INVALID });
  });
});
