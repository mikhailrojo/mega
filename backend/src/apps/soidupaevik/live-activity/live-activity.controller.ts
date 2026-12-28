import { BadRequestException, Body, Controller, Headers, HttpCode, HttpStatus, Post, ServiceUnavailableException, UseGuards } from '@nestjs/common';
import { LiveActivityService } from './live-activity.service.js';
import { getStartResult, getTokenEntryResult } from './live-activity.validation.js';
import { LiveActivityErrorCode } from './constants/error-codes.js';
import type { LiveActivityStartInput, LiveActivityTokenInput } from './domain/live-activity.js';
import { AppIdGuard } from '../../../common/guards/app-id.guard.js';
import { AppScope } from '../../../common/guards/app-scope.decorator.js';
import { APP_ID_HEADER, DEVICE_UUID_HEADER } from '../../../common/constants/headers.js';
import { SOIDUPAEVIK_APP_ID } from '../../../apps-registry/apps-registry.constants.js';

type TokenOutput = {
  saved: boolean;
};

type StartOutput = {
  sent: boolean;
};

@Controller(`apps/${SOIDUPAEVIK_APP_ID}/live-activity`)
@AppScope(SOIDUPAEVIK_APP_ID)
@UseGuards(AppIdGuard)
export class LiveActivityController {
  constructor(private readonly liveActivityService: LiveActivityService) {}

  @Post('token')
  @HttpCode(HttpStatus.OK)
  async setToken(
    @Body() input: LiveActivityTokenInput,
    @Headers(APP_ID_HEADER) appId: string,
    @Headers(DEVICE_UUID_HEADER) deviceUuid: string,
  ): Promise<TokenOutput> {
    const tokenResult = getTokenEntryResult(input ?? {}, { appId, deviceUuid });
    if ('errorCode' in tokenResult) {
      throw new BadRequestException(tokenResult.errorCode);
    }
    await this.liveActivityService.setToken(tokenResult.value);
    return { saved: true };
  }

  @Post('start')
  @HttpCode(HttpStatus.OK)
  async setStart(
    @Body() input: LiveActivityStartInput,
    @Headers(APP_ID_HEADER) appId: string,
    @Headers(DEVICE_UUID_HEADER) deviceUuid: string,
  ): Promise<StartOutput> {
    if (!this.liveActivityService.getIsConfigured()) {
      throw new ServiceUnavailableException(LiveActivityErrorCode.APNS_NOT_CONFIGURED);
    }
    const startResult = getStartResult(input ?? {});
    if ('errorCode' in startResult) {
      throw new BadRequestException(startResult.errorCode);
    }
    const outcome = await this.liveActivityService.setStartPush(appId, deviceUuid, startResult.value);
    if (!outcome.sent) {
      throw new BadRequestException(outcome.errorCode);
    }
    return { sent: true };
  }
}
