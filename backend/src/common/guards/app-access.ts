import { ErrorCode } from '../constants/error-codes.js';

export type AppAccessRequest = {
  headerAppId: string | undefined;
  scopeAppId: string | undefined;
  deviceUuid: string | undefined;
  registeredAppIds: string[];
};

export const getAppAccessError = ({
  headerAppId,
  scopeAppId,
  deviceUuid,
  registeredAppIds,
}: AppAccessRequest): ErrorCode | undefined => {
  if (!headerAppId || !registeredAppIds.includes(headerAppId)) {
    return ErrorCode.UNKNOWN_APP_ID;
  }
  if (scopeAppId !== undefined && scopeAppId !== headerAppId) {
    return ErrorCode.APP_ID_MISMATCH;
  }
  if (!deviceUuid) {
    return ErrorCode.DEVICE_UUID_MISSING;
  }
  return undefined;
};
