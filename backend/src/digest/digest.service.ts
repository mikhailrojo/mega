import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Cron } from '@nestjs/schedule';
import { Model } from 'mongoose';
import { AppEvent } from '../events/schemas/event.schema.js';
import { AppDevice } from '../events/schemas/device.schema.js';
import { DigestRun } from './schemas/digest-run.schema.js';
import { TelegramClient } from '../telegram/telegram.client.js';
import { getDigestStats } from './digest-stats.js';
import type { DigestDevice, DigestEvent } from './digest-stats.js';
import { getDigestText } from './digest-format.js';
import { getDigestWindow } from './digest-window.js';
import type { DigestKind, DigestWindow } from './digest-window.js';

const DAILY_DIGEST_CRON = '0 9 * * *';
const WEEKLY_DIGEST_CRON = '0 9 * * 1';
const MONTHLY_DIGEST_CRON = '0 9 1 * *';
const DIGEST_TIME_ZONE = 'Europe/Tallinn';
const DUPLICATE_KEY_ERROR = 11000;
const DIGEST_ALREADY_SENT = 'DIGEST_ALREADY_SENT';
const DIGEST_SENT = 'DIGEST_SENT';

const getIsDuplicateKeyError = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && 'code' in error && error.code === DUPLICATE_KEY_ERROR;

@Injectable()
export class DigestService {
  private readonly logger = new Logger(DigestService.name);

  constructor(
    @InjectModel(AppEvent.name) private readonly eventModel: Model<AppEvent>,
    @InjectModel(AppDevice.name) private readonly deviceModel: Model<AppDevice>,
    @InjectModel(DigestRun.name) private readonly digestRunModel: Model<DigestRun>,
    private readonly telegramClient: TelegramClient,
  ) {}

  @Cron(DAILY_DIGEST_CRON, { timeZone: DIGEST_TIME_ZONE })
  async setDailyDigest(): Promise<undefined> {
    return this.setDigest('daily');
  }

  @Cron(WEEKLY_DIGEST_CRON, { timeZone: DIGEST_TIME_ZONE })
  async setWeeklyDigest(): Promise<undefined> {
    return this.setDigest('weekly');
  }

  @Cron(MONTHLY_DIGEST_CRON, { timeZone: DIGEST_TIME_ZONE })
  async setMonthlyDigest(): Promise<undefined> {
    return this.setDigest('monthly');
  }

  private async setDigest(kind: DigestKind): Promise<undefined> {
    const digestWindow = getDigestWindow(kind, new Date());
    try {
      await this.digestRunModel.create({ key: digestWindow.key });
    } catch (error) {
      if (getIsDuplicateKeyError(error)) {
        this.logger.log(DIGEST_ALREADY_SENT, digestWindow.key);
        return undefined;
      }
      throw error;
    }
    await this.telegramClient.setMessage(await this.getDigestText(digestWindow));
    this.logger.log(DIGEST_SENT, digestWindow.key);
    return undefined;
  }

  async getDigestText({ start, end, title }: DigestWindow): Promise<string> {
    const period = { $gte: start, $lt: end };
    const [events, newDevices] = await Promise.all([
      this.eventModel.find({ created_at: period }, { appId: 1, deviceUuid: 1, type: 1, country: 1, platform: 1, appVersion: 1, _id: 0 }).lean<DigestEvent[]>(),
      this.deviceModel.find({ firstSeenAt: period }, { appId: 1, country: 1, platform: 1, _id: 0 }).lean<DigestDevice[]>(),
    ]);
    return getDigestText(title, getDigestStats(events, newDevices));
  }
}
