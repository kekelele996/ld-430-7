import { Body, Controller, Get, Param, Post, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { DOWNLOAD_ROUTES } from '../routes/download.routes';
import { DownloadService } from '../services/download.service';
import { DownloadPurpose } from '../types/enums';
import type { AuthUser } from '../types/interfaces';
import { ok } from '../utils/response';

@ApiTags('downloads')
@Controller(DOWNLOAD_ROUTES.root)
export class DownloadController {
  constructor(private readonly downloadService: DownloadService) {}

  @Get()
  async findAll() {
    return ok(await this.downloadService.findAll());
  }

  @Get(DOWNLOAD_ROUTES.unreported)
  async findUnreported(@Req() req: Request & { user?: AuthUser }) {
    const user = req.user ?? { id: 'anonymous' };
    return ok(await this.downloadService.findUnreported(user.id));
  }

  @Post(DOWNLOAD_ROUTES.byAsset)
  async create(@Param('assetId') assetId: string, @Req() req: Request & { user?: AuthUser }, @Body('purpose') purpose: DownloadPurpose = DownloadPurpose.Personal) {
    return ok(await this.downloadService.create(assetId, req.user ?? { id: 'anonymous', role: undefined as never }, purpose), '下载已记录');
  }
}
