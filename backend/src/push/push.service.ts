import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PushSubscription } from './schemas/push-subscription.schema.js';
import { PushDelivery } from './schemas/push-delivery.schema.js';
import { ExpoPushClient } from './expo-push.client.js';
import { MONGO_DUPLICATE_KEY_CODE } from './constants/push.constants.js';
import { PushErrorCode } from './constants/error-codes.js';
import type { PushMessage, PushSubscriptionEntry } from './domain/push.js';

const PUSH_SENT_EVENT = 'PUSH_SENT';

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
    try {
      const unregisteredTokens = await this.expoPushClient.getUnregisteredTokens(claimedMessages);
      if (unregisteredTokens.length > 0) {
        await this.subscriptionModel.updateMany({ appId, pushToken: { $in: unregisteredTokens } }, { $set: { isActive: false } });
      }
      this.logger.log(PUSH_SENT_EVENT, { appId, count: claimedMessages.length, unregistered: unregisteredTokens.length });
      return claimedMessages.length;
    } catch (error) {
      await this.deliveryModel.deleteMany({
        appId,
        $or: claimedMessages.map((message) => ({ deviceUuid: message.deviceUuid, dedupeKey: message.dedupeKey })),
      });
      this.logger.error(PushErrorCode.PUSH_SEND_FAILED, { appId, error: String(error) });
      return 0;
    }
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
