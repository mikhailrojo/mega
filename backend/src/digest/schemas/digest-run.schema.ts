import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ collection: 'digest_runs', timestamps: { createdAt: 'created_at', updatedAt: false }, versionKey: false })
export class DigestRun {
  @Prop({ required: true, unique: true })
  key!: string;
}

export const DigestRunSchema = SchemaFactory.createForClass(DigestRun);
