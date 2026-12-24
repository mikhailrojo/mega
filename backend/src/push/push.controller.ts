import { BadRequestException, Body, Controller, Delete, Headers, HttpCode, HttpStatus, Put, UseGuards } from '@nestjs/common';
import { PushService } from './push.service.js';
import { getPushSubscriptionResult } from './push.validation.js';
import type { PushSubscriptionInput } from './domain/push.js';
import { AppIdGuard } from '../common/guards/app-id.guard.js';
import { APP_ID_HEADER, DEVICE_UUID_HEADER } from '../common/constants/headers.js';

type SubscriptionOutput = {
  subscribed: boolean;
};

@Controller('push/subscription')
@UseGuards(AppIdGuard)
export class PushController {
  constructor(private readonly pushService: PushService) {}

  @Put()
  async setSubscription(
    @Body() input: PushSubscriptionInput,
    @Headers(APP_ID_HEADER) appId: string,
    @Headers(DEVICE_UUID_HEADER) deviceUuid: string,
  ): Promise<SubscriptionOutput> {
    const subscriptionResult = getPushSubscriptionResult(input ?? {}, { appId, deviceUuid });
    if ('errorCode' in subscriptionResult) {
      throw new BadRequestException(subscriptionResult.errorCode);
    }
    await this.pushService.setSubscription(subscriptionResult.entry);
    return { subscribed: true };
  }

  @Delete()
  @HttpCode(HttpStatus.OK)
  async setSubscriptionInactive(@Headers(APP_ID_HEADER) appId: string, @Headers(DEVICE_UUID_HEADER) deviceUuid: string): Promise<SubscriptionOutput> {
    await this.pushService.setSubscriptionInactive(appId, deviceUuid);
    return { subscribed: false };
  }
}
