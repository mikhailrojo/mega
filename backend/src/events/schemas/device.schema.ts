import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ collection: 'devices', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }, versionKey: false })
export class AppDevice {
  @Prop({ required: true })
  appId!: string;

  @Prop({ required: true })
  deviceUuid!: string;

  @Prop({ required: true })
  firstSeenAt!: Date;

  @Prop({ required: true })
  lastSeenAt!: Date;

  @Prop({ type: String, default: null })
  platform!: string | null;

  @Prop({ type: String, default: null })
  appVersion!: string | null;

  @Prop({ type: String, default: null })
  country!: string | null;
}

export const AppDeviceSchema = SchemaFactory.createForClass(AppDevice);
AppDeviceSchema.index({ appId: 1, deviceUuid: 1 }, { unique: true });
AppDeviceSchema.index({ firstSeenAt: -1 });
