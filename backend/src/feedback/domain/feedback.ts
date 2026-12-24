export type FeedbackInput = {
  message?: unknown;
  locale?: unknown;
  country?: unknown;
  appVersion?: unknown;
  contact?: unknown;
};

export type FeedbackContext = {
  appId: string;
  deviceUuid: string;
  receivedAt: Date;
};

export type FeedbackEntry = {
  appId: string;
  deviceUuid: string;
  message: string;
  locale: string | null;
  country: string | null;
  appVersion: string | null;
  contact: string | null;
  receivedAt: string;
};

export type FeedbackResult = { entry: FeedbackEntry } | { errorCode: string };
