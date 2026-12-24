import { Module } from '@nestjs/common';
import { FeedbackController } from './feedback.controller.js';
import { FeedbackService } from './feedback.service.js';
import { TelegramClient } from './telegram.client.js';

@Module({
  controllers: [FeedbackController],
  providers: [FeedbackService, TelegramClient],
})
export class FeedbackModule {}
