import { Body, Controller, Get, Inject, Post, Req } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { MiniappDisabilityCertificationApplicationService } from './disability-certification.application-service';
import {
  MiniappDisabilityCertificationCurrentResponseDto,
  MiniappDisabilityCertificationSubmissionResponseDto,
  MiniappDisabilityCertificationUploadPreparationResponseDto,
  PrepareMiniappDisabilityCertificationUploadDto,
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
}
