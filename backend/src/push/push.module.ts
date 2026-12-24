import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PushController } from './push.controller.js';
import { PushService } from './push.service.js';
import { ExpoPushClient } from './expo-push.client.js';
import { PushSubscription, PushSubscriptionSchema } from './schemas/push-subscription.schema.js';
import { PushDelivery, PushDeliverySchema } from './schemas/push-delivery.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PushSubscription.name, schema: PushSubscriptionSchema },
      { name: PushDelivery.name, schema: PushDeliverySchema },
    ]),
  ],
  controllers: [PushController],
  providers: [PushService, ExpoPushClient],
  exports: [PushService],
})
export class PushModule {}
