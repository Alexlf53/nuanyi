import { BadRequestException, Controller, Get, Inject, Param, Query, Res } from '@nestjs/common';
import type { PublicCompanyDetailContentDto } from '@nuanyi/shared-kernel';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { parseStaticMapDimensions } from '../../../foundation/location/location-static-map.provider';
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

  @Get(':companyId/logo/file')
  @RequireRoutePermission('miniapp.companyDetail.logoFile')
  async logoFile(
    @Param('companyId') companyId: string,
    @Res() response: { redirect(status: number, url: string): void; setHeader(name: string, value: string | number): void; send(body: Buffer): void },
  ): Promise<void> {
    const resolved = await this.service.readLogoFile(companyId);
    if (resolved.mode === 'redirect') {
      response.redirect(302, resolved.url);
      return;
    }
    response.setHeader('content-type', resolved.mimeType);
    response.setHeader('content-length', resolved.bytes.length);
    response.send(resolved.bytes);
  }

  @Get(':companyId/logo/thumbnail/:width')
  @RequireRoutePermission('miniapp.companyDetail.logoFile')
  async logoThumbnail(
    @Param('companyId') companyId: string,
    @Param('width') width: string,
    @Res() response: { setHeader(name: string, value: string | number): void; send(body: Buffer): void },
  ): Promise<void> {
    const thumbnailWidth = parseThumbnailWidth(width);
    const file = await this.service.readLogoThumbnail(companyId, thumbnailWidth);
    response.setHeader('content-type', file.mimeType);
    response.setHeader('content-length', file.bytes.length);
    response.send(file.bytes);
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

  @Get(':companyId/static-map')
  @RequireRoutePermission('miniapp.companyDetail.staticMap')
  async staticMap(
    @Param('companyId') companyId: string,
    @Query('width') width: string | undefined,
    @Query('height') height: string | undefined,
    @Res() response: {
      setHeader(name: string, value: string | number): void;
      send(body: Buffer): void;
    },
  ): Promise<void> {
    const size = parseStaticMapDimensions({
      width,
      height,
      defaultWidth: 640,
      defaultHeight: 360,
    });
    const resolved = await this.service.readStaticMap(companyId, size);
    response.setHeader('cache-control', 'no-store');
    response.setHeader('content-type', resolved.mimeType);
    response.setHeader('content-length', resolved.bytes.length);
    response.send(resolved.bytes);
  }
}

function parseThumbnailWidth(value: string): 128 | 256 {
  if (value === '128') return 128;
  if (value === '256') return 256;
  throw new BadRequestException('企业 Logo 缩略图尺寸无效');
}
