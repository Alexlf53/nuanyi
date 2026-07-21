import { Controller, Get, Inject, Param, Res } from '@nestjs/common';
import type { PublicCompanyDetailContentDto } from '@nuanyi/shared-kernel';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { MiniappCompanyPublicDetailApplicationService } from './company-public-detail.application-service';

@Controller('miniapp/companies')
export class MiniappCompanyPublicDetailController {
  constructor(
    @Inject(MiniappCompanyPublicDetailApplicationService)
    private readonly service: MiniappCompanyPublicDetailApplicationService,
  ) {}

  @Get(':companyId')
  @RequireRoutePermission('miniapp.companyDetail.get')
  get(@Param('companyId') companyId: string): Promise<ApiResponseDto<PublicCompanyDetailContentDto>> {
    return this.service.get(companyId).then(ok);
  }

  @Get(':companyId/album/:albumItemId/file')
  @RequireRoutePermission('miniapp.companyDetail.albumFile')
  async file(
    @Param('companyId') companyId: string,
    @Param('albumItemId') albumItemId: string,
    @Res() response: { redirect(status: number, url: string): void; setHeader(name: string, value: string | number): void; send(body: Buffer): void },
  ): Promise<void> {
    const resolved = await this.service.readAlbumFile(companyId, albumItemId);
    if (resolved.mode === 'redirect') {
      response.redirect(302, resolved.url);
      return;
    }
    response.setHeader('content-type', resolved.mimeType);
    response.setHeader('content-length', resolved.bytes.length);
    response.send(resolved.bytes);
  }
}
