import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UsageReport, type UsageReportDocument } from '../models/usageReport.schema';
import { DownloadRecord, type DownloadRecordDocument } from '../models/downloadRecord.schema';
import { UsageScenario } from '../types/enums';
import type { UsageReportQuery } from '../types/interfaces';

@Injectable()
export class UsageReportService {
  constructor(
    @InjectModel(UsageReport.name) private readonly reportModel: Model<UsageReportDocument>,
    @InjectModel(DownloadRecord.name) private readonly downloadModel: Model<DownloadRecordDocument>,
  ) {}

  async submit(downloadRecordId: string, reporterId: string, usageScenario: UsageScenario, projectName: string, usageDetail?: string) {
    const record = await this.downloadModel.findById(downloadRecordId);
    if (!record) throw new NotFoundException('下载记录不存在');
    if (record.downloaderId !== reporterId) throw new BadRequestException('只能为自己的下载记录补报用途');
    if (record.isReported) throw new BadRequestException('该下载记录已补报用途');

    const report = await this.reportModel.create({
      downloadRecordId: new Types.ObjectId(downloadRecordId),
      assetId: record.assetId,
      reporterId,
      usageScenario,
      projectName,
      usageDetail,
    });

    await this.downloadModel.findByIdAndUpdate(downloadRecordId, { isReported: true });

    return report;
  }

  findByAsset(assetId: string, query?: UsageReportQuery) {
    const filter: Record<string, unknown> = { assetId: new Types.ObjectId(assetId) };
    if (query?.scenario) filter.usageScenario = query.scenario;
    if (query?.startDate || query?.endDate) {
      filter.reportedAt = {};
      if (query.startDate) (filter.reportedAt as Record<string, unknown>).$gte = new Date(query.startDate);
      if (query.endDate) (filter.reportedAt as Record<string, unknown>).$lte = new Date(query.endDate);
    }
    return this.reportModel.find(filter).sort({ reportedAt: -1 }).exec();
  }

  findByUser(userId: string, query?: UsageReportQuery) {
    const filter: Record<string, unknown> = { reporterId: userId };
    if (query?.scenario) filter.usageScenario = query.scenario;
    if (query?.startDate || query?.endDate) {
      filter.reportedAt = {};
      if (query.startDate) (filter.reportedAt as Record<string, unknown>).$gte = new Date(query.startDate);
      if (query.endDate) (filter.reportedAt as Record<string, unknown>).$lte = new Date(query.endDate);
    }
    return this.reportModel.find(filter).sort({ reportedAt: -1 }).exec();
  }

  findUnreported(userId: string) {
    return this.downloadModel
      .find({ downloaderId: userId, isReported: false })
      .sort({ downloadedAt: -1 })
      .exec();
  }
}
