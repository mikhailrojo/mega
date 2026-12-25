import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PushSubscription } from './schemas/push-subscription.schema.js';
import { PushDelivery } from './schemas/push-delivery.schema.js';
import { ExpoPushClient } from './expo-push.client.js';
import { EXPO_RECEIPTS_DELAY_MS, MONGO_DUPLICATE_KEY_CODE } from './constants/push.constants.js';
import { PushErrorCode } from './constants/error-codes.js';
import type { PushMessage, PushSubscriptionEntry, SentPush } from './domain/push.js';
import { getFailedTickets, getReceiptsOutcome, getUnregisteredTokens, type DeliveryTicket } from './push-tickets.js';

const PUSH_SENT_EVENT = 'PUSH_SENT';
const PUSH_RECEIPTS_CHECKED_EVENT = 'PUSH_RECEIPTS_CHECKED';
const EVERY_15_MINUTES = '*/15 * * * *';

const getIsDuplicateKeyError = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && 'code' in error && error.code === MONGO_DUPLICATE_KEY_CODE;

@Injectable()
export class PushService {
  private readonly logger = new Logger(PushService.name);

  constructor(
    @InjectModel(PushSubscription.name) private readonly subscriptionModel: Model<PushSubscription>,
    @InjectModel(PushDelivery.name) private readonly deliveryModel: Model<PushDelivery>,
    private readonly expoPushClient: ExpoPushClient,
  ) {}

  async setSubscription(entry: PushSubscriptionEntry): Promise<undefined> {
    await this.subscriptionModel.findOneAndUpdate(
      { appId: entry.appId, deviceUuid: entry.deviceUuid },
      { $set: { ...entry, isActive: true } },
      { upsert: true },
    );
    return undefined;
  }

  async setSubscriptionInactive(appId: string, deviceUuid: string): Promise<undefined> {
    await this.subscriptionModel.updateOne({ appId, deviceUuid }, { $set: { isActive: false } });
    return undefined;
  }

  async getActiveSubscriptions(appId: string): Promise<PushSubscriptionEntry[]> {
    return this.subscriptionModel
      .find({ appId, isActive: true }, { _id: 0, appId: 1, deviceUuid: 1, pushToken: 1, platform: 1, locale: 1, timeZone: 1, latitude: 1, longitude: 1 })
      .lean<PushSubscriptionEntry[]>();
  }

  async setPushesOnce(appId: string, messages: PushMessage[]): Promise<number> {
    const claimedMessages = (await Promise.all(messages.map((message) => this.getClaimedMessage(appId, message)))).filter(
      (message): message is PushMessage => message !== undefined,
    );
    if (claimedMessages.length === 0) {
      return 0;
    }
    const sentPushes = await this.expoPushClient.setPushes(claimedMessages).catch(async (error: unknown) => {
      await this.deliveryModel.deleteMany({
        appId,
        $or: claimedMessages.map((message) => ({ deviceUuid: message.deviceUuid, dedupeKey: message.dedupeKey })),
      });
      this.logger.error(PushErrorCode.PUSH_SEND_FAILED, { appId, error: String(error) });
      return undefined;
    });
    if (!sentPushes) {
      return 0;
    }
    const unregisteredTokens = getUnregisteredTokens(sentPushes);
    if (unregisteredTokens.length > 0) {
      await this.subscriptionModel.updateMany({ appId, pushToken: { $in: unregisteredTokens } }, { $set: { isActive: false } });
    }
    await this.setDeliveryTickets(appId, sentPushes);
    const failedTickets = getFailedTickets(sentPushes);
    if (failedTickets.length > 0) {
      this.logger.error(PushErrorCode.PUSH_SEND_FAILED, { appId, errors: failedTickets });
    }
    this.logger.log(PUSH_SENT_EVENT, { appId, count: claimedMessages.length, unregistered: unregisteredTokens.length, failed: failedTickets.length });
    return claimedMessages.length;
  }

  @Cron(EVERY_15_MINUTES)
  async setReceiptsChecked(): Promise<undefined> {
    try {
      const deliveries = await this.deliveryModel
        .find(
          { ticketId: { $type: 'string' }, receiptCheckedAt: null, sentAt: { $lt: new Date(Date.now() - EXPO_RECEIPTS_DELAY_MS) } },
          { _id: 0, appId: 1, ticketId: 1, pushToken: 1 },
        )
        .lean<DeliveryTicket[]>();
      if (deliveries.length === 0) {
        return undefined;
      }
      const ticketIds = deliveries.map((delivery) => delivery.ticketId);
      const { failedReceipts, unregisteredTokens } = getReceiptsOutcome(deliveries, await this.expoPushClient.getReceipts(ticketIds));
      failedReceipts.forEach((failedReceipt) => this.logger.error(PushErrorCode.PUSH_RECEIPT_FAILED, failedReceipt));
      if (unregisteredTokens.length > 0) {
        await this.subscriptionModel.updateMany({ pushToken: { $in: unregisteredTokens } }, { $set: { isActive: false } });
      }
      await this.deliveryModel.updateMany({ ticketId: { $in: ticketIds } }, { $set: { receiptCheckedAt: new Date() } });
      this.logger.log(PUSH_RECEIPTS_CHECKED_EVENT, { count: ticketIds.length, failed: failedReceipts.length });
    } catch (error) {
      this.logger.error(PushErrorCode.PUSH_RECEIPTS_CHECK_FAILED, { error: String(error) });
    }
    return undefined;
  }

  private async setDeliveryTickets(appId: string, sentPushes: SentPush[]): Promise<undefined> {
    const ticketUpdates = sentPushes.flatMap(({ message, ticket }) =>
      ticket?.id
        ? [
            {
              updateOne: {
                filter: { appId, deviceUuid: message.deviceUuid, dedupeKey: message.dedupeKey },
                update: { $set: { ticketId: ticket.id, pushToken: message.pushToken } },
              },
            },
          ]
        : [],
    );
    if (ticketUpdates.length > 0) {
      await this.deliveryModel.bulkWrite(ticketUpdates);
    }
    return undefined;
  }

  private async getClaimedMessage(appId: string, message: PushMessage): Promise<PushMessage | undefined> {
    try {
      await this.deliveryModel.create({ appId, deviceUuid: message.deviceUuid, dedupeKey: message.dedupeKey, sentAt: new Date() });
      return message;
    } catch (error) {
      if (getIsDuplicateKeyError(error)) {
        return undefined;
      }
      throw error;
    }
  }
}
