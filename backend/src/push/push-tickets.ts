import { EXPO_DEVICE_NOT_REGISTERED } from './constants/push.constants.js';
import type { ExpoPushReceipt, SentPush } from './domain/push.js';

export type DeliveryTicket = {
  appId: string;
  ticketId: string;
  pushToken: string | null;
};

export type FailedReceipt = {
  appId: string;
  error: string;
  message: string;
};

export type ReceiptsOutcome = {
  failedReceipts: FailedReceipt[];
  unregisteredTokens: string[];
};

const UNKNOWN_ERROR = 'Unknown';

export const getUnregisteredTokens = (sentPushes: SentPush[]): string[] =>
  sentPushes.filter(({ ticket }) => ticket?.details?.error === EXPO_DEVICE_NOT_REGISTERED).map(({ message }) => message.pushToken);

export const getFailedTickets = (sentPushes: SentPush[]): string[] =>
  sentPushes
    .filter(({ ticket }) => ticket?.status === 'error' && ticket.details?.error !== EXPO_DEVICE_NOT_REGISTERED)
    .map(({ ticket }) => ticket?.details?.error ?? ticket?.message ?? UNKNOWN_ERROR);

export const getReceiptsOutcome = (deliveries: DeliveryTicket[], receipts: Map<string, ExpoPushReceipt>): ReceiptsOutcome =>
  deliveries.reduce<ReceiptsOutcome>(
    (outcome, delivery) => {
      const receipt = receipts.get(delivery.ticketId);
      if (receipt?.status !== 'error') {
        return outcome;
      }
      const error = receipt.details?.error ?? UNKNOWN_ERROR;
      return {
        failedReceipts: [...outcome.failedReceipts, { appId: delivery.appId, error, message: receipt.message ?? '' }],
        unregisteredTokens:
          error === EXPO_DEVICE_NOT_REGISTERED && delivery.pushToken ? [...outcome.unregisteredTokens, delivery.pushToken] : outcome.unregisteredTokens,
      };
    },
    { failedReceipts: [], unregisteredTokens: [] },
  );
