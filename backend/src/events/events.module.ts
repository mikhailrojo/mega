import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EventsController } from './events.controller.js';
import { EventsService } from './events.service.js';
import { AppEvent, AppEventSchema } from './schemas/event.schema.js';
import { AppDevice, AppDeviceSchema } from './schemas/device.schema.js';
import { LiveEventsService } from './live-events.service.js';
import { GeoModule } from '../geo/geo.module.js';
import { TelegramModule } from '../telegram/telegram.module.js';

@Module({
  imports: [
    GeoModule,
    TelegramModule,
    MongooseModule.forFeature([
      { name: AppEvent.name, schema: AppEventSchema },
      { name: AppDevice.name, schema: AppDeviceSchema },
    ]),
  ],
  controllers: [EventsController],
  providers: [EventsService, LiveEventsService],
  exports: [MongooseModule],
})
export class EventsModule {}
