import { Body, Controller, Get, Headers, Inject, Post } from '@nestjs/common';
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

@Controller('miniapp/disability-certification')
export class MiniappDisabilityCertificationController {
  constructor(
    @Inject(MiniappDisabilityCertificationApplicationService)
    private readonly applicationService: MiniappDisabilityCertificationApplicationService,
  ) {}

  @Get('current')
  @RequireRoutePermission('miniapp.disabilityCertification.current')
  async getCurrent(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
  ): Promise<ApiResponseDto<MiniappDisabilityCertificationCurrentResponseDto>> {
    return ok(await this.applicationService.getCurrent({ userId }));
  }

  @Post('submissions')
  @RequireRoutePermission('miniapp.disabilityCertification.submit')
  async submit(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: SubmitMiniappDisabilityCertificationDto,
  ): Promise<ApiResponseDto<MiniappDisabilityCertificationSubmissionResponseDto>> {
    return ok(await this.applicationService.submit({ userId }, body));
  }

  @Post('upload-preparations')
  async prepareUpload(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: PrepareMiniappDisabilityCertificationUploadDto,
  ): Promise<ApiResponseDto<MiniappDisabilityCertificationUploadPreparationResponseDto>> {
    return ok(await this.applicationService.prepareUpload({ userId }, body));
  }
}
