import { BadRequestException, Body, Controller, Headers, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { EventsService } from './events.service.js';
import { getEventResult } from './event-input.js';
import type { EventInput } from './event-input.js';
import { APP_VERSION_HEADER, PLATFORM_HEADER } from './constants/events.constants.js';
import { AppIdGuard } from '../common/guards/app-id.guard.js';
import { APP_ID_HEADER, DEVICE_UUID_HEADER } from '../common/constants/headers.js';
import { GeoService } from '../geo/geo.service.js';
import { getClientIp } from '../geo/ip-address.js';

type EventOutput = {
  received: true;
};

@Controller('events')
@UseGuards(AppIdGuard)
export class EventsController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly geoService: GeoService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async setEvent(
    @Body() input: EventInput,
    @Headers(APP_ID_HEADER) appId: string,
    @Headers(DEVICE_UUID_HEADER) deviceUuid: string,
    @Headers(PLATFORM_HEADER) platform: string | undefined,
    @Headers(APP_VERSION_HEADER) appVersion: string | undefined,
    @Req() request: Request,
  ): Promise<EventOutput> {
    const eventResult = getEventResult(input ?? {}, {
      appId,
      deviceUuid,
      platform,
      appVersion,
      country: this.geoService.getCountry(getClientIp(request.headers, request.socket.remoteAddress)),
    });
    if ('errorCode' in eventResult) {
      throw new BadRequestException(eventResult.errorCode);
    }
    await this.eventsService.setEvent(eventResult.event);
    return { received: true };
  }
}
