import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ApnsClient } from './apns.client.js';
import { getStartPayload } from './apns-payload.js';
import { LiveActivityErrorCode } from './constants/error-codes.js';
import { LiveActivityToken } from './schemas/live-activity-token.schema.js';
import type { ApnsSendResult, LiveActivityEnvironment, LiveActivityStart, LiveActivityTokenEntry } from './domain/live-activity.js';

const LIVE_ACTIVITY_START_SENT_EVENT = 'LIVE_ACTIVITY_START_SENT';
const APNS_OK_STATUS = 200;
const APNS_GONE_STATUS = 410;

type StoredToken = {
  pushToStartToken: string;
  environment: LiveActivityEnvironment;
};

export type StartPushOutcome = { sent: true } | { sent: false; errorCode: string; result?: ApnsSendResult };

@Injectable()
export class LiveActivityService {
  private readonly logger = new Logger(LiveActivityService.name);

  constructor(
    @InjectModel(LiveActivityToken.name) private readonly tokenModel: Model<LiveActivityToken>,
    private readonly apnsClient: ApnsClient,
  ) {}

  getIsConfigured(): boolean {
    return this.apnsClient.getIsConfigured();
  }

  async setToken(entry: LiveActivityTokenEntry): Promise<undefined> {
    await this.tokenModel.findOneAndUpdate({ appId: entry.appId, deviceUuid: entry.deviceUuid }, { $set: entry }, { upsert: true });
    return undefined;
  }

  async setStartPush(appId: string, deviceUuid: string, start: LiveActivityStart): Promise<StartPushOutcome> {
    const storedToken = await this.tokenModel.findOne({ appId, deviceUuid }, { _id: 0, pushToStartToken: 1, environment: 1 }).lean<StoredToken>();
    if (storedToken === null) {
      return { sent: false, errorCode: LiveActivityErrorCode.LIVE_ACTIVITY_TOKEN_MISSING };
    }
    const result = await this.apnsClient
      .setStartPush(storedToken.pushToStartToken, storedToken.environment, getStartPayload(start, Date.now()))
      .catch((error: unknown) => {
        this.logger.error(LiveActivityErrorCode.APNS_SEND_FAILED, { appId, deviceUuid, error: String(error) });
        return null;
      });
    if (result === null) {
      return { sent: false, errorCode: LiveActivityErrorCode.APNS_SEND_FAILED };
    }
    if (result.status === APNS_GONE_STATUS) {
      await this.tokenModel.deleteOne({ appId, deviceUuid });
    }
    if (result.status !== APNS_OK_STATUS) {
      this.logger.error(LiveActivityErrorCode.APNS_SEND_FAILED, { appId, deviceUuid, status: result.status, reason: result.reason });
      return { sent: false, errorCode: LiveActivityErrorCode.APNS_SEND_FAILED, result };
    }
    this.logger.log(LIVE_ACTIVITY_START_SENT_EVENT, { appId, deviceUuid, environment: storedToken.environment });
    return { sent: true };
  }
}
