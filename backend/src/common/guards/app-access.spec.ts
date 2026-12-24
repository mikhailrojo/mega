import { describe, expect, it } from 'vitest';
import { getAppAccessError } from './app-access.js';
import { ErrorCode } from '../constants/error-codes.js';

const REGISTERED_APP_IDS = ['arka'];
const DEVICE_UUID = 'device-1';

describe('getAppAccessError', () => {
  it('allows a registered app with a device uuid', () => {
    expect(
      getAppAccessError({
        headerAppId: 'arka',
        scopeAppId: 'arka',
        deviceUuid: DEVICE_UUID,
        registeredAppIds: REGISTERED_APP_IDS,
      }),
    ).toBeUndefined();
  });

  it('rejects a missing app id', () => {
    expect(
      getAppAccessError({
        headerAppId: undefined,
        scopeAppId: undefined,
        deviceUuid: DEVICE_UUID,
        registeredAppIds: REGISTERED_APP_IDS,
      }),
    ).toBe(ErrorCode.UNKNOWN_APP_ID);
  });

  it('rejects an unknown app id', () => {
    expect(
      getAppAccessError({
        headerAppId: 'kilovoog',
        scopeAppId: undefined,
        deviceUuid: DEVICE_UUID,
        registeredAppIds: REGISTERED_APP_IDS,
      }),
    ).toBe(ErrorCode.UNKNOWN_APP_ID);
  });

  it('rejects a header app id that differs from the app scope of the route', () => {
    expect(
      getAppAccessError({
        headerAppId: 'arka',
        scopeAppId: 'other',
        deviceUuid: DEVICE_UUID,
        registeredAppIds: ['arka', 'other'],
      }),
    ).toBe(ErrorCode.APP_ID_MISMATCH);
  });

  it('rejects a missing device uuid', () => {
    expect(
      getAppAccessError({
        headerAppId: 'arka',
        scopeAppId: 'arka',
        deviceUuid: undefined,
        registeredAppIds: REGISTERED_APP_IDS,
      }),
    ).toBe(ErrorCode.DEVICE_UUID_MISSING);
  });
});
