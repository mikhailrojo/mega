import { BadRequestException, Body, Controller, Headers, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { FeedbackService } from './feedback.service.js';
import { getFeedbackResult } from './feedback.validation.js';
import type { FeedbackInput } from './domain/feedback.js';
import { AppIdGuard } from '../common/guards/app-id.guard.js';
import { APP_ID_HEADER, DEVICE_UUID_HEADER } from '../common/constants/headers.js';

type FeedbackOutput = {
  received: true;
};

@Controller('feedback')
@UseGuards(AppIdGuard)
export class FeedbackController {
  constructor(private readonly feedbackService: FeedbackService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async setFeedback(
    @Body() input: FeedbackInput,
    @Headers(APP_ID_HEADER) appId: string,
    @Headers(DEVICE_UUID_HEADER) deviceUuid: string,
  ): Promise<FeedbackOutput> {
    const feedbackResult = getFeedbackResult(input ?? {}, { appId, deviceUuid, receivedAt: new Date() });
    if ('errorCode' in feedbackResult) {
      throw new BadRequestException(feedbackResult.errorCode);
    }
    await this.feedbackService.setFeedback(feedbackResult.entry);
    return { received: true };
  }
}
