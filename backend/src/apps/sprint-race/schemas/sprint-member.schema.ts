import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ collection: 'sprint_race_members', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }, versionKey: false })
export class SprintMember {
  @Prop({ required: true })
  groupCode!: string;

  @Prop({ required: true })
  deviceUuid!: string;

  @Prop({ required: true })
  name!: string;

  @Prop({ required: true })
  animalId!: string;

  @Prop({ type: String, default: null })
  hatId!: string | null;

  @Prop({ type: String, default: null })
  glassesId!: string | null;

  @Prop({ type: String, default: null })
  color!: string | null;

  @Prop({ type: Number, default: null })
  best!: number | null;

  @Prop({ type: Date, default: null })
  runningUntil!: Date | null;
}

export const SprintMemberSchema = SchemaFactory.createForClass(SprintMember);
SprintMemberSchema.index({ groupCode: 1, deviceUuid: 1 }, { unique: true });
