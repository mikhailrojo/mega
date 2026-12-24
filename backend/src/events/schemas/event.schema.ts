import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { SchemaTypes } from 'mongoose';

@Schema({ collection: 'events', timestamps: { createdAt: 'created_at', updatedAt: false }, versionKey: false })
export class AppEvent {
  @Prop({ required: true })
  appId!: string;

  @Prop({ required: true })
  deviceUuid!: string;

  @Prop({ required: true })
  type!: string;

  @Prop({ type: SchemaTypes.Mixed, default: {} })
  payload!: Record<string, unknown>;

  @Prop({ type: String, default: null })
  platform!: string | null;

  @Prop({ type: String, default: null })
  appVersion!: string | null;

  @Prop({ type: String, default: null })
  country!: string | null;

  created_at!: Date;
}

export const AppEventSchema = SchemaFactory.createForClass(AppEvent);
AppEventSchema.index({ appId: 1, created_at: -1 });
AppEventSchema.index({ created_at: -1 });
