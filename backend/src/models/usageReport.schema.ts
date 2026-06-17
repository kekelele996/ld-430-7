import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { UsageScenario } from '../types/enums';

export type UsageReportDocument = HydratedDocument<UsageReport>;

@Schema({ timestamps: true })
export class UsageReport {
  @Prop({ type: Types.ObjectId, ref: 'DownloadRecord', required: true })
  downloadRecordId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Asset', required: true })
  assetId!: Types.ObjectId;

  @Prop({ required: true })
  reporterId!: string;

  @Prop({ enum: UsageScenario, required: true })
  usageScenario!: UsageScenario;

  @Prop({ required: true })
  projectName!: string;

  @Prop({ required: false })
  usageDetail?: string;

  @Prop({ default: () => new Date() })
  reportedAt!: Date;
}

export const UsageReportSchema = SchemaFactory.createForClass(UsageReport);

UsageReportSchema.index({ assetId: 1, reportedAt: -1 });
UsageReportSchema.index({ reporterId: 1, reportedAt: -1 });
