import { Body, Controller, Delete, Get, Inject, Param, Post, Req } from '@nestjs/common';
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

  @Delete('materials/:materialId')
  @RequireRoutePermission('miniapp.disabilityCertification.submit')
  async deleteMaterial(
    @Req() request: { requestContext: RequestContext },
    @Param('materialId') materialId: string,
  ): Promise<ApiResponseDto<MiniappDisabilityCertificationCurrentResponseDto>> {
    return ok(await this.applicationService.deleteMaterial(request.requestContext, materialId));
  }
}
