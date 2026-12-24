import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ collection: 'push_subscriptions', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }, versionKey: false })
export class PushSubscription {
  @Prop({ required: true })
  appId!: string;

  @Prop({ required: true })
  deviceUuid!: string;

  @Prop({ required: true })
  pushToken!: string;

  @Prop({ required: true })
  platform!: string;

  @Prop({ type: String, default: null })
  locale!: string | null;

  @Prop({ type: String, default: null })
  timeZone!: string | null;

  @Prop({ type: Number, default: null })
  latitude!: number | null;

  @Prop({ type: Number, default: null })
  longitude!: number | null;

  @Prop({ required: true, default: true })
  isActive!: boolean;
}

export const PushSubscriptionSchema = SchemaFactory.createForClass(PushSubscription);
PushSubscriptionSchema.index({ appId: 1, deviceUuid: 1 }, { unique: true });
PushSubscriptionSchema.index({ appId: 1, isActive: 1 });
