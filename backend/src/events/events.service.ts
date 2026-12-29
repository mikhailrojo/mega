import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AppEvent } from './schemas/event.schema.js';
import { AppDevice } from './schemas/device.schema.js';
import { LiveEventsService } from './live-events.service.js';
import type { EventRecord } from './event-input.js';

@Injectable()
export class EventsService {
  constructor(
    @InjectModel(AppEvent.name) private readonly eventModel: Model<AppEvent>,
    @InjectModel(AppDevice.name) private readonly deviceModel: Model<AppDevice>,
    private readonly liveEventsService: LiveEventsService,
  ) {}

  async setEvent(event: EventRecord): Promise<undefined> {
    const now = new Date();
    const [, previousDevice] = await Promise.all([
      this.eventModel.create(event),
      this.deviceModel.findOneAndUpdate(
        { appId: event.appId, deviceUuid: event.deviceUuid },
        {
          $setOnInsert: { firstSeenAt: now },
          $set: {
            lastSeenAt: now,
            platform: event.platform,
            appVersion: event.appVersion,
            ...(event.country ? { country: event.country } : {}),
          },
        },
        { upsert: true },
      ),
    ]);
    this.liveEventsService.setLiveEvent(event, previousDevice === null);
    return undefined;
  }
}
