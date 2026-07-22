import { Body, Controller, Get, Headers, Inject, Put } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { MiniappResumeApplicationService } from '../resume/resume.application-service';
import {
  MiniappAddressProfileDto,
  MiniappAddressProfileReadDto,
  MiniappCurrentJobExpectationProfileDto,
  SaveMiniappJobExpectationSegmentRequestDto,
} from '../resume/resume.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';

@Controller('miniapp/profile')
export class MiniappProfileController {
  constructor(
    @Inject(MiniappResumeApplicationService)
    private readonly resumeApplicationService: MiniappResumeApplicationService,
  ) {}

  @Get('job-expectation')
  @RequireRoutePermission('miniapp.jobExpectations.current')
  getCurrentJobExpectationProfile(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
  ): Promise<ApiResponseDto<MiniappCurrentJobExpectationProfileDto>> {
    return this.resumeApplicationService.getCurrentJobExpectation({ userId }).then(ok);
  }

  @Put('job-expectation')
  @RequireRoutePermission('miniapp.jobExpectations.current.update')
  async saveCurrentJobExpectationProfile(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: SaveMiniappJobExpectationSegmentRequestDto,
  ): Promise<ApiResponseDto<MiniappCurrentJobExpectationProfileDto>> {
    return ok(await this.resumeApplicationService.saveCurrentJobExpectationSegment({ userId }, body));
  }

  @Get('address')
  @RequireRoutePermission('miniapp.resume.current')
  async getCurrentAddressProfile(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
  ): Promise<ApiResponseDto<MiniappAddressProfileReadDto>> {
    return ok(await this.resumeApplicationService.getCurrentAddressProfile({ userId }));
  }

  @Put('address')
  @RequireRoutePermission('miniapp.resume.save')
  async saveCurrentAddressProfile(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: MiniappAddressProfileDto,
  ): Promise<ApiResponseDto<MiniappAddressProfileDto>> {
    return ok(await this.resumeApplicationService.saveCurrentAddressProfile({ userId }, body));
  }
}
