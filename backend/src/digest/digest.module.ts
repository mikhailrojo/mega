import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';
import { DigestService } from './digest.service.js';
import { DigestRun, DigestRunSchema } from './schemas/digest-run.schema.js';
import { EventsModule } from '../events/events.module.js';
import { TelegramModule } from '../telegram/telegram.module.js';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    EventsModule,
    TelegramModule,
    MongooseModule.forFeature([{ name: DigestRun.name, schema: DigestRunSchema }]),
  ],
  providers: [DigestService],
  exports: [DigestService],
})
export class DigestModule {}
