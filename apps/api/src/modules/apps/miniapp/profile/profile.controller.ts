import { Body, Controller, Get, Headers, Inject, Put } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { MiniappResumeApplicationService } from '../resume/resume.application-service';
import {
  MiniappAddressProfileDto,
  MiniappCurrentJobExpectationProfileDto,
  SaveMiniappJobExpectationSegmentRequestDto,
} from '../resume/resume.dto';

@Controller('miniapp/profile')
export class MiniappProfileController {
  constructor(
    @Inject(MiniappResumeApplicationService)
    private readonly resumeApplicationService: MiniappResumeApplicationService,
  ) {}

  @Get('job-expectation')
  getCurrentJobExpectationProfile(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
  ): ApiResponseDto<MiniappCurrentJobExpectationProfileDto> {
    return ok(this.resumeApplicationService.getCurrentJobExpectation({ userId }));
  }

  @Put('job-expectation')
  async saveCurrentJobExpectationProfile(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: SaveMiniappJobExpectationSegmentRequestDto,
  ): Promise<ApiResponseDto<MiniappCurrentJobExpectationProfileDto>> {
    return ok(await this.resumeApplicationService.saveCurrentJobExpectationSegment({ userId }, body));
  }

  @Get('address')
  getCurrentAddressProfile(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
  ): ApiResponseDto<MiniappAddressProfileDto> {
    return ok(this.resumeApplicationService.getCurrentAddressProfile({ userId }));
  }

  @Put('address')
  async saveCurrentAddressProfile(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: MiniappAddressProfileDto,
  ): Promise<ApiResponseDto<MiniappAddressProfileDto>> {
    return ok(await this.resumeApplicationService.saveCurrentAddressProfile({ userId }, body));
  }
}
