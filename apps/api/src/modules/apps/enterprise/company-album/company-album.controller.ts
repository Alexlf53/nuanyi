import { Body, Controller, Delete, Get, Inject, Param, Post, Put, Req, Res } from '@nestjs/common';

import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';
import { EnterpriseSessionService } from '../../../foundation/auth/enterprise-session.service';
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
    @Inject(EnterpriseSessionService)
    private readonly enterpriseSessionService: EnterpriseSessionService,
  ) {}

  @Get()
  @RequireRoutePermission('enterprise.companyAlbum.list')
  async list(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<CompanyAlbumListDto>> {
    return ok(await this.applicationService.list(scope(request, this.enterpriseSessionService)));
  }

  @Get(':albumItemId')
  @RequireRoutePermission('enterprise.companyAlbum.get')
  async get(
    @Param('albumItemId') albumItemId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<CompanyAlbumItemDto>> {
    return ok(await this.applicationService.get(scope(request, this.enterpriseSessionService), albumItemId));
  }

  @Get(':albumItemId/file')
  @RequireRoutePermission('enterprise.companyAlbum.get')
  async file(
    @Param('albumItemId') albumItemId: string,
    @Req() request: { requestContext: RequestContext },
    @Res() response: { setHeader(name: string, value: string | number): void; send(body: Buffer): void },
  ): Promise<void> {
    const file = await this.applicationService.readFile(scope(request, this.enterpriseSessionService), albumItemId);
    response.setHeader('content-type', file.mimeType);
    response.setHeader('content-length', file.bytes.length);
    response.send(file.bytes);
  }

  @Post('prepare')
  @RequireRoutePermission('enterprise.companyAlbum.prepare')
  prepare(
    @Req() request: { requestContext: RequestContext },
    @Body() body: PrepareCompanyAlbumUploadRequestDto,
  ): ApiResponseDto<PrepareCompanyAlbumUploadResultDto> {
    return ok(this.applicationService.prepareUpload(scope(request, this.enterpriseSessionService), body));
  }

  @Post()
  @RequireRoutePermission('enterprise.companyAlbum.submit')
  async submit(
    @Req() request: { requestContext: RequestContext },
    @Body() body: CommitCompanyAlbumUploadRequestDto,
  ): Promise<ApiResponseDto<CompanyAlbumItemDto>> {
    return ok(await this.applicationService.submit(scope(request, this.enterpriseSessionService), body));
  }

  @Delete(':albumItemId')
  @RequireRoutePermission('enterprise.companyAlbum.delete')
  async delete(
    @Param('albumItemId') albumItemId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<CompanyAlbumDeleteResultDto>> {
    return ok(await this.applicationService.delete(scope(request, this.enterpriseSessionService), albumItemId));
  }

  @Put('order')
  @RequireRoutePermission('enterprise.companyAlbum.reorder')
  async reorder(
    @Req() request: { requestContext: RequestContext },
    @Body() body: CompanyAlbumReorderRequestDto,
  ): Promise<ApiResponseDto<CompanyAlbumListDto>> {
    return ok(await this.applicationService.reorder(scope(request, this.enterpriseSessionService), body));
  }
}

function scope(request: { requestContext: RequestContext }, sessionService: EnterpriseSessionService) {
  const session = sessionService.fromRequestContext(request.requestContext);
  return { companyId: session.companyId, accountId: session.accountId ?? undefined };
}
