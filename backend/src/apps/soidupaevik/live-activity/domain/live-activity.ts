import type { LIVE_ACTIVITY_ENVIRONMENTS, LIVE_ACTIVITY_PROP_KEYS } from '../constants/live-activity.constants.js';

export type LiveActivityEnvironment = (typeof LIVE_ACTIVITY_ENVIRONMENTS)[number];

export type LiveActivityPropKey = (typeof LIVE_ACTIVITY_PROP_KEYS)[number];

export type LiveActivityProps = Record<LiveActivityPropKey, string>;

export type LiveActivityTokenInput = {
  pushToStartToken?: unknown;
  environment?: unknown;
};

export type LiveActivityTokenEntry = {
  appId: string;
  deviceUuid: string;
  pushToStartToken: string;
  environment: LiveActivityEnvironment;
};

export type LiveActivityStartInput = {
  props?: unknown;
  alertTitle?: unknown;
  alertBody?: unknown;
};

export type LiveActivityStart = {
  props: LiveActivityProps;
  alertTitle: string;
  alertBody: string;
};

export type ValidationResult<Value> = { value: Value } | { errorCode: string };

export type ApnsCredentials = {
  keyId: string;
  teamId: string;
  privateKey: string;
};

export type ApnsSendResult = {
  status: number;
  reason: string | null;
};
