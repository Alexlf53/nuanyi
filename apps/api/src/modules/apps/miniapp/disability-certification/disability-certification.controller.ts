import { Body, Controller, Get, Headers, Inject, Post } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { MiniappDisabilityCertificationApplicationService } from './disability-certification.application-service';
import {
  MiniappDisabilityCertificationCurrentResponseDto,
  MiniappDisabilityCertificationSubmissionResponseDto,
  SubmitMiniappDisabilityCertificationDto,
} from './disability-certification.dto';

@Controller('miniapp/disability-certification')
export class MiniappDisabilityCertificationController {
  constructor(
    @Inject(MiniappDisabilityCertificationApplicationService)
    private readonly applicationService: MiniappDisabilityCertificationApplicationService,
  ) {}

  @Get('current')
  getCurrent(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
  ): ApiResponseDto<MiniappDisabilityCertificationCurrentResponseDto> {
    return ok(this.applicationService.getCurrent({ userId }));
  }

  @Post('submissions')
  submit(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: SubmitMiniappDisabilityCertificationDto,
  ): ApiResponseDto<MiniappDisabilityCertificationSubmissionResponseDto> {
    return ok(this.applicationService.submit({ userId }, body));
  }
}
