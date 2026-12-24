import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EventsController } from './events.controller.js';
import { EventsService } from './events.service.js';
import { AppEvent, AppEventSchema } from './schemas/event.schema.js';
import { AppDevice, AppDeviceSchema } from './schemas/device.schema.js';
import { GeoModule } from '../geo/geo.module.js';

@Module({
  imports: [
    GeoModule,
    MongooseModule.forFeature([
      { name: AppEvent.name, schema: AppEventSchema },
      { name: AppDevice.name, schema: AppDeviceSchema },
    ]),
  ],
  controllers: [EventsController],
  providers: [EventsService],
  exports: [MongooseModule],
})
export class EventsModule {}
