import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LiveActivityController } from './live-activity.controller.js';
import { LiveActivityService } from './live-activity.service.js';
import { ApnsClient } from './apns.client.js';
import { LiveActivityToken, LiveActivityTokenSchema } from './schemas/live-activity-token.schema.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: LiveActivityToken.name, schema: LiveActivityTokenSchema }])],
  controllers: [LiveActivityController],
  providers: [LiveActivityService, ApnsClient],
})
export class LiveActivityModule {}
