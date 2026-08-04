import { BadRequestException, Body, Controller, Delete, Get, Inject, Param, Post, Req, Res } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { MiniappDisabilityCertificationApplicationService } from './disability-certification.application-service';
import {
  MiniappDisabilityCertificationCurrentResponseDto,
  MiniappDisabilityCertificationSubmissionResponseDto,
  MiniappDisabilityCertificationUploadPreparationResponseDto,
  PrepareMiniappDisabilityCertificationUploadDto,
  CommitMiniappDisabilityCertificationMaterialUploadDto,
  SubmitMiniappDisabilityCertificationDto,
} from './disability-certification.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';

@Controller('miniapp/disability-certification')
export class MiniappDisabilityCertificationController {
  constructor(
    @Inject(MiniappDisabilityCertificationApplicationService)
    private readonly applicationService: MiniappDisabilityCertificationApplicationService,
  ) {}

  @Get('current')
  @RequireRoutePermission('miniapp.disabilityCertification.current')
  async getCurrent(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<MiniappDisabilityCertificationCurrentResponseDto>> {
    return ok(await this.applicationService.getCurrent(request.requestContext));
  }

  @Get('materials/:fileId/thumbnail/:width')
  @RequireRoutePermission('miniapp.disabilityCertification.current')
  async readMaterialThumbnail(
    @Req() request: { requestContext: RequestContext },
    @Param('fileId') fileId: string,
    @Param('width') width: string,
    @Res() response: { setHeader(name: string, value: string | number): void; send(body: Buffer): void },
  ): Promise<void> {
    const material = await this.applicationService.readMaterialThumbnail(request.requestContext, fileId, parseThumbnailWidth(width));
    response.setHeader('content-type', material.mimeType);
    response.setHeader('content-length', material.bytes.length);
    response.send(material.bytes);
  }

  @Post('submissions')
  @RequireRoutePermission('miniapp.disabilityCertification.submit')
  async submit(
    @Req() request: { requestContext: RequestContext },
    @Body() body: SubmitMiniappDisabilityCertificationDto,
  ): Promise<ApiResponseDto<MiniappDisabilityCertificationSubmissionResponseDto>> {
    return ok(await this.applicationService.submit(request.requestContext, body));
  }

  @Post('upload-preparations')
  @RequireRoutePermission('miniapp.disabilityCertification.submit')
  async prepareUpload(
    @Req() request: { requestContext: RequestContext },
    @Body() body: PrepareMiniappDisabilityCertificationUploadDto,
  ): Promise<ApiResponseDto<MiniappDisabilityCertificationUploadPreparationResponseDto>> {
    return ok(await this.applicationService.prepareUpload(request.requestContext, body));
  }

  @Post('materials')
  @RequireRoutePermission('miniapp.disabilityCertification.submit')
  async commitMaterialUpload(
    @Req() request: { requestContext: RequestContext },
    @Body() body: CommitMiniappDisabilityCertificationMaterialUploadDto,
  ): Promise<ApiResponseDto<MiniappDisabilityCertificationCurrentResponseDto>> {
    return ok(await this.applicationService.commitMaterialUpload(request.requestContext, body));
  }

  @Delete('materials/:fileId')
  @RequireRoutePermission('miniapp.disabilityCertification.submit')
  async deleteMaterial(
    @Req() request: { requestContext: RequestContext },
    @Param('fileId') fileId: string,
  ): Promise<ApiResponseDto<MiniappDisabilityCertificationCurrentResponseDto>> {
    return ok(await this.applicationService.deleteMaterial(request.requestContext, fileId));
  }
}

function parseThumbnailWidth(value: string): 128 | 256 {
  if (value === '128') return 128;
  if (value === '256') return 256;
  throw new BadRequestException('残障认证材料缩略图尺寸无效');
}
