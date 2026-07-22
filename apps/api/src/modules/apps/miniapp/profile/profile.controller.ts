import { Body, Controller, Get, Inject, Put, Req } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { MiniappResumeApplicationService } from '../resume/resume.application-service';
import {
  MiniappAddressProfileDto,
  MiniappAddressProfileReadDto,
  MiniappCurrentJobExpectationProfileDto,
  SaveMiniappJobExpectationSegmentRequestDto,
} from '../resume/resume.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';
import { MiniappSessionService } from '../../../foundation/auth/miniapp-session.service';

@Controller('miniapp/profile')
export class MiniappProfileController {
  constructor(
    @Inject(MiniappResumeApplicationService)
    private readonly resumeApplicationService: MiniappResumeApplicationService,
    @Inject(MiniappSessionService) private readonly miniappSessionService: MiniappSessionService,
  ) {}

  @Get('job-expectation')
  @RequireRoutePermission('miniapp.jobExpectations.current')
  getCurrentJobExpectationProfile(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<MiniappCurrentJobExpectationProfileDto>> {
    return this.resumeApplicationService.getCurrentJobExpectation({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }).then(ok);
  }

  @Put('job-expectation')
  @RequireRoutePermission('miniapp.jobExpectations.current.update')
  async saveCurrentJobExpectationProfile(
    @Req() request: { requestContext: RequestContext },
    @Body() body: SaveMiniappJobExpectationSegmentRequestDto,
  ): Promise<ApiResponseDto<MiniappCurrentJobExpectationProfileDto>> {
    return ok(await this.resumeApplicationService.saveCurrentJobExpectationSegment({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }, body));
  }

  @Get('address')
  @RequireRoutePermission('miniapp.resume.current')
  async getCurrentAddressProfile(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<MiniappAddressProfileReadDto>> {
    return ok(await this.resumeApplicationService.getCurrentAddressProfile({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }));
  }

  @Put('address')
  @RequireRoutePermission('miniapp.resume.save')
  async saveCurrentAddressProfile(
    @Req() request: { requestContext: RequestContext },
    @Body() body: MiniappAddressProfileDto,
  ): Promise<ApiResponseDto<MiniappAddressProfileDto>> {
    return ok(await this.resumeApplicationService.saveCurrentAddressProfile({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }, body));
  }
}
