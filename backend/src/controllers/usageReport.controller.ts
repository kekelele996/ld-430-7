import { Body, Controller, Get, Param, Post, Query, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { USAGE_REPORT_ROUTES } from '../routes/usageReport.routes';
import { UsageReportService } from '../services/usageReport.service';
import { UsageScenario } from '../types/enums';
import type { AuthUser, UsageReportQuery } from '../types/interfaces';
import { ok } from '../utils/response';

@ApiTags('usage-reports')
@Controller(USAGE_REPORT_ROUTES.root)
export class UsageReportController {
  constructor(private readonly usageReportService: UsageReportService) {}

  @Post(USAGE_REPORT_ROUTES.submit)
  async submit(
    @Req() req: Request & { user?: AuthUser },
    @Body('downloadRecordId') downloadRecordId: string,
    @Body('usageScenario') usageScenario: UsageScenario,
    @Body('projectName') projectName: string,
    @Body('usageDetail') usageDetail?: string,
  ) {
    const user = req.user ?? { id: 'anonymous' };
    return ok(await this.usageReportService.submit(downloadRecordId, user.id, usageScenario, projectName, usageDetail), '用途已补报');
  }

  @Get(USAGE_REPORT_ROUTES.byAsset)
  async findByAsset(
    @Param('assetId') assetId: string,
    @Query('scenario') scenario?: UsageScenario,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const query: UsageReportQuery = { scenario, startDate, endDate };
    return ok(await this.usageReportService.findByAsset(assetId, query));
  }

  @Get(USAGE_REPORT_ROUTES.byUser)
  async findByUser(
    @Param('userId') userId: string,
    @Query('scenario') scenario?: UsageScenario,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const query: UsageReportQuery = { scenario, startDate, endDate };
    return ok(await this.usageReportService.findByUser(userId, query));
  }
}
