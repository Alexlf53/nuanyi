import { Body, Controller, Delete, Get, Headers, Inject, Param, Post, Put, Res } from '@nestjs/common';

import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { EnterpriseCompanyAlbumApplicationService } from './company-album.application-service';
import {
  CommitCompanyAlbumUploadRequestDto,
  CompanyAlbumDeleteResultDto,
  CompanyAlbumItemDto,
  CompanyAlbumListDto,
  CompanyAlbumReorderRequestDto,
  PrepareCompanyAlbumUploadRequestDto,
  PrepareCompanyAlbumUploadResultDto,
} from './company-album.dto';

@Controller('enterprise/company/album')
export class EnterpriseCompanyAlbumController {
  constructor(
    @Inject(EnterpriseCompanyAlbumApplicationService)
    private readonly applicationService: EnterpriseCompanyAlbumApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('enterprise.companyAlbum.list')
  async list(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): Promise<ApiResponseDto<CompanyAlbumListDto>> {
    return ok(await this.applicationService.list({ companyId, accountId }));
  }

  @Get(':albumItemId')
  @RequireRoutePermission('enterprise.companyAlbum.get')
  async get(
    @Param('albumItemId') albumItemId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): Promise<ApiResponseDto<CompanyAlbumItemDto>> {
    return ok(await this.applicationService.get({ companyId, accountId }, albumItemId));
  }

  @Get(':albumItemId/file')
  @RequireRoutePermission('enterprise.companyAlbum.get')
  async file(
    @Param('albumItemId') albumItemId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Res() response: { setHeader(name: string, value: string | number): void; send(body: Buffer): void },
  ): Promise<void> {
    const file = await this.applicationService.readFile({ companyId, accountId }, albumItemId);
    response.setHeader('content-type', file.mimeType);
    response.setHeader('content-length', file.bytes.length);
    response.send(file.bytes);
  }

  @Post('prepare')
  @RequireRoutePermission('enterprise.companyAlbum.prepare')
  prepare(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: PrepareCompanyAlbumUploadRequestDto,
  ): ApiResponseDto<PrepareCompanyAlbumUploadResultDto> {
    return ok(this.applicationService.prepareUpload({ companyId, accountId }, body));
  }

  @Post()
  @RequireRoutePermission('enterprise.companyAlbum.submit')
  async submit(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: CommitCompanyAlbumUploadRequestDto,
  ): Promise<ApiResponseDto<CompanyAlbumItemDto>> {
    return ok(await this.applicationService.submit({ companyId, accountId }, body));
  }

  @Delete(':albumItemId')
  @RequireRoutePermission('enterprise.companyAlbum.delete')
  async delete(
    @Param('albumItemId') albumItemId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): Promise<ApiResponseDto<CompanyAlbumDeleteResultDto>> {
    return ok(await this.applicationService.delete({ companyId, accountId }, albumItemId));
  }

  @Put('order')
  @RequireRoutePermission('enterprise.companyAlbum.reorder')
  async reorder(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: CompanyAlbumReorderRequestDto,
  ): Promise<ApiResponseDto<CompanyAlbumListDto>> {
    return ok(await this.applicationService.reorder({ companyId, accountId }, body));
  }
}
