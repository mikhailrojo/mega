export type PushSubscriptionInput = {
  pushToken?: unknown;
  platform?: unknown;
  locale?: unknown;
  timeZone?: unknown;
  latitude?: unknown;
  longitude?: unknown;
};

export type PushSubscriptionEntry = {
  appId: string;
  deviceUuid: string;
  pushToken: string;
  platform: string;
  locale: string | null;
  timeZone: string | null;
  latitude: number | null;
  longitude: number | null;
};

export type PushSubscriptionResult = { entry: PushSubscriptionEntry } | { errorCode: string };

export type PushMessage = {
  deviceUuid: string;
  pushToken: string;
  dedupeKey: string;
  title: string;
  body: string;
  data?: Record<string, string>;
};

export type ExpoPushTicket = {
  status: 'ok' | 'error';
  id?: string;
  message?: string;
  details?: { error?: string };
};

export type ExpoPushResponse = {
  data?: ExpoPushTicket[];
};

export type SentPush = {
  message: PushMessage;
  ticket: ExpoPushTicket | undefined;
};

export type ExpoPushReceipt = {
  status: 'ok' | 'error';
  message?: string;
  details?: { error?: string };
};

export type ExpoReceiptsResponse = {
  data?: Record<string, ExpoPushReceipt>;
};
