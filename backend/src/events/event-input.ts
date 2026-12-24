import { EVENT_CONTEXT_MAX_LENGTH, EVENT_PAYLOAD_MAX_BYTES, EVENT_TYPE_PATTERN } from './constants/events.constants.js';
import { EventsErrorCode } from './constants/error-codes.js';

export type EventInput = {
  type?: unknown;
  payload?: unknown;
};

export type EventContext = {
  appId: string;
  deviceUuid: string;
  platform: string | undefined;
  appVersion: string | undefined;
  country: string | null;
};

export type EventRecord = {
  appId: string;
  deviceUuid: string;
  type: string;
  payload: Record<string, unknown>;
  platform: string | null;
  appVersion: string | null;
  country: string | null;
};

export type EventResult = { event: EventRecord } | { errorCode: EventsErrorCode };

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const getContextText = (value: string | undefined): string | null => {
  const trimmedValue = value?.trim().slice(0, EVENT_CONTEXT_MAX_LENGTH) ?? '';
  return trimmedValue === '' ? null : trimmedValue;
};

export const getEventResult = (input: EventInput, context: EventContext): EventResult => {
  if (typeof input.type !== 'string' || !EVENT_TYPE_PATTERN.test(input.type)) {
    return { errorCode: EventsErrorCode.EVENT_TYPE_INVALID };
  }
  const payload = input.payload ?? {};
  if (!isPlainObject(payload)) {
    return { errorCode: EventsErrorCode.EVENT_PAYLOAD_INVALID };
  }
  if (Buffer.byteLength(JSON.stringify(payload)) > EVENT_PAYLOAD_MAX_BYTES) {
    return { errorCode: EventsErrorCode.EVENT_PAYLOAD_TOO_LARGE };
  }
  return {
    event: {
      appId: context.appId,
      deviceUuid: context.deviceUuid,
      type: input.type,
      payload,
      platform: getContextText(context.platform),
      appVersion: getContextText(context.appVersion),
      country: context.country,
    },
  };
};
