import {
  APNS_TOKEN_PATTERN,
  LIVE_ACTIVITY_ENVIRONMENTS,
  LIVE_ACTIVITY_PROP_KEYS,
  LIVE_ACTIVITY_TEXT_MAX_LENGTH,
} from './constants/live-activity.constants.js';
import { LiveActivityErrorCode } from './constants/error-codes.js';
import type {
  LiveActivityEnvironment,
  LiveActivityPropKey,
  LiveActivityProps,
  LiveActivityStart,
  LiveActivityStartInput,
  LiveActivityTokenEntry,
  LiveActivityTokenInput,
  ValidationResult,
} from './domain/live-activity.js';

type DeviceContext = {
  appId: string;
  deviceUuid: string;
};

const getIsEnvironment = (value: unknown): value is LiveActivityEnvironment =>
  typeof value === 'string' && LIVE_ACTIVITY_ENVIRONMENTS.some((environment) => environment === value);

const getText = (value: unknown): string | null => (typeof value === 'string' ? value.slice(0, LIVE_ACTIVITY_TEXT_MAX_LENGTH) : null);

const getIsRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

const getProps = (value: unknown): LiveActivityProps | null => {
  if (!getIsRecord(value)) {
    return null;
  }
  const entries = LIVE_ACTIVITY_PROP_KEYS.map((key): [LiveActivityPropKey, string | null] => [key, getText(value[key])]);
  if (entries.some(([, text]) => text === null)) {
    return null;
  }
  return entries.reduce<LiveActivityProps>((props, [key, text]) => ({ ...props, [key]: text ?? '' }), {
    title: '',
    subtitle: '',
    kmLabel: '',
    kmText: '',
    euroText: '',
    minutesText: '',
  });
};

export const getTokenEntryResult = (input: LiveActivityTokenInput, context: DeviceContext): ValidationResult<LiveActivityTokenEntry> => {
  const token = typeof input.pushToStartToken === 'string' ? input.pushToStartToken.trim().toLowerCase() : '';
  if (!APNS_TOKEN_PATTERN.test(token)) {
    return { errorCode: LiveActivityErrorCode.LIVE_ACTIVITY_TOKEN_INVALID };
  }
  if (!getIsEnvironment(input.environment)) {
    return { errorCode: LiveActivityErrorCode.LIVE_ACTIVITY_ENVIRONMENT_INVALID };
  }
  return { value: { ...context, pushToStartToken: token, environment: input.environment } };
};

export const getStartResult = (input: LiveActivityStartInput): ValidationResult<LiveActivityStart> => {
  const props = getProps(input.props);
  if (props === null) {
    return { errorCode: LiveActivityErrorCode.LIVE_ACTIVITY_PROPS_INVALID };
  }
  return { value: { props, alertTitle: getText(input.alertTitle) ?? props.title, alertBody: getText(input.alertBody) ?? props.subtitle } };
};
