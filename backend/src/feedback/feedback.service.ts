import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { appendFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { FEEDBACK_FILE_NAME } from './constants/feedback.constants.js';
import type { FeedbackEntry } from './domain/feedback.js';

const FEEDBACK_LOG_EVENT = 'FEEDBACK_RECEIVED';

@Injectable()
export class FeedbackService {
  private readonly logger = new Logger(FeedbackService.name);

  constructor(private readonly configService: ConfigService) {}

  async setFeedback(entry: FeedbackEntry): Promise<undefined> {
    const feedbackDirectory = resolve(this.configService.getOrThrow<string>('DATA_DIR'));
    await mkdir(feedbackDirectory, { recursive: true });
    await appendFile(join(feedbackDirectory, FEEDBACK_FILE_NAME), `${JSON.stringify(entry)}\n`, 'utf8');
    this.logger.log(FEEDBACK_LOG_EVENT, { appId: entry.appId, length: entry.message.length });
    return undefined;
  }
}
