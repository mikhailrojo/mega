import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ collection: 'sprint_race_groups', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }, versionKey: false })
export class SprintGroup {
  @Prop({ required: true })
  code!: string;

  @Prop({ required: true })
  ownerDeviceUuid!: string;

  @Prop({ required: true, default: false })
  isClosed!: boolean;
}

export const SprintGroupSchema = SchemaFactory.createForClass(SprintGroup);
SprintGroupSchema.index({ code: 1 }, { unique: true });
