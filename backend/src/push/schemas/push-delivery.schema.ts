import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { PUSH_DELIVERY_TTL_SECONDS } from '../constants/push.constants.js';

@Schema({ collection: 'push_deliveries', timestamps: false, versionKey: false })
export class PushDelivery {
  @Prop({ required: true })
  appId!: string;

  @Prop({ required: true })
  deviceUuid!: string;

  @Prop({ required: true })
  dedupeKey!: string;

  @Prop({ required: true })
  sentAt!: Date;

  @Prop({ type: String, default: null })
  pushToken!: string | null;

  @Prop({ type: String, default: null })
  ticketId!: string | null;

  @Prop({ type: Date, default: null })
  receiptCheckedAt!: Date | null;
}

export const PushDeliverySchema = SchemaFactory.createForClass(PushDelivery);
PushDeliverySchema.index({ appId: 1, deviceUuid: 1, dedupeKey: 1 }, { unique: true });
PushDeliverySchema.index({ sentAt: 1 }, { expireAfterSeconds: PUSH_DELIVERY_TTL_SECONDS });
PushDeliverySchema.index({ ticketId: 1 }, { partialFilterExpression: { ticketId: { $type: 'string' } } });
