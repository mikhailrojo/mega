import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { LIVE_ACTIVITY_TOKEN_TTL_SECONDS } from '../constants/live-activity.constants.js';

@Schema({ collection: 'live_activity_tokens', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }, versionKey: false })
export class LiveActivityToken {
  @Prop({ required: true })
  appId!: string;

  @Prop({ required: true })
  deviceUuid!: string;

  @Prop({ required: true })
  pushToStartToken!: string;

  @Prop({ required: true })
  environment!: string;
}

export const LiveActivityTokenSchema = SchemaFactory.createForClass(LiveActivityToken);
LiveActivityTokenSchema.index({ appId: 1, deviceUuid: 1 }, { unique: true });
LiveActivityTokenSchema.index({ updated_at: 1 }, { expireAfterSeconds: LIVE_ACTIVITY_TOKEN_TTL_SECONDS });
