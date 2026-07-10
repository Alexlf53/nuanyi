import { Body, Controller, Delete, Get, Headers, Inject, Param, Post, Put } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { MiniappResumeApplicationService } from './resume.application-service';
import {
  CreateMiniappResumeAttachmentRequestDto,
  MiniappAddressDto,
  MiniappAddressProfileDto,
  MiniappCurrentJobExpectationProfileDto,
  MiniappJobExpectationsDto,
  PrepareMiniappResumeAttachmentUploadResultDto,
  SaveMiniappJobExpectationSegmentRequestDto,
  SaveMiniappJobExpectationRequestDto,
  MiniappResumeAttachmentUploadResultDto,
  MiniappResumeDto,
  SaveMiniappResumeRequestDto,
} from './resume.dto';

@Controller('miniapp/resume')
export class MiniappResumeController {
  constructor(
    @Inject(MiniappResumeApplicationService)
    private readonly applicationService: MiniappResumeApplicationService,
  ) {}

  @Get('current')
  getCurrent(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
  ): ApiResponseDto<MiniappResumeDto> {
    return ok(this.applicationService.getCurrent({ userId }));
  }

  @Put('current')
  saveCurrent(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: SaveMiniappResumeRequestDto,
  ): ApiResponseDto<MiniappResumeDto> {
    return ok(this.applicationService.saveCurrent({ userId }, body));
  }

  @Get('/../job-expectations')
  listJobExpectations(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
  ): ApiResponseDto<MiniappJobExpectationsDto> {
    return ok(this.applicationService.listJobExpectations({ userId }));
  }

  @Post('/../job-expectations')
  async createJobExpectation(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: SaveMiniappJobExpectationRequestDto,
  ): Promise<ApiResponseDto<MiniappJobExpectationsDto>> {
    return ok(await this.applicationService.createJobExpectation({ userId }, body));
  }

  @Put('/../job-expectations/:expectationId')
  async updateJobExpectation(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Param('expectationId') expectationId: string,
    @Body() body: SaveMiniappJobExpectationRequestDto,
  ): Promise<ApiResponseDto<MiniappJobExpectationsDto>> {
    return ok(await this.applicationService.updateJobExpectation({ userId }, expectationId, body));
  }

  @Delete('/../job-expectations/:expectationId')
  async deleteJobExpectation(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Param('expectationId') expectationId: string,
  ): Promise<ApiResponseDto<MiniappJobExpectationsDto>> {
    return ok(await this.applicationService.deleteJobExpectation({ userId }, expectationId));
  }

  @Post('/../job-expectations/:expectationId/current')
  async setCurrentJobExpectation(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Param('expectationId') expectationId: string,
  ): Promise<ApiResponseDto<MiniappJobExpectationsDto>> {
    return ok(await this.applicationService.setCurrentJobExpectation({ userId }, expectationId));
  }

  @Get('/../profile/job-expectation')
  getCurrentJobExpectationProfile(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
  ): ApiResponseDto<MiniappCurrentJobExpectationProfileDto> {
    return ok(this.applicationService.getCurrentJobExpectation({ userId }));
  }

  @Put('/../profile/job-expectation')
  async saveCurrentJobExpectationProfile(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: SaveMiniappJobExpectationSegmentRequestDto,
  ): Promise<ApiResponseDto<MiniappCurrentJobExpectationProfileDto>> {
    return ok(await this.applicationService.saveCurrentJobExpectationSegment({ userId }, body));
  }

  @Get('/../address')
  getCurrentAddress(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
  ): ApiResponseDto<MiniappAddressDto> {
    return ok(this.applicationService.getCurrentAddress({ userId }));
  }

  @Put('/../address')
  async saveCurrentAddress(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: MiniappAddressDto,
  ): Promise<ApiResponseDto<MiniappAddressDto>> {
    return ok(await this.applicationService.saveCurrentAddress({ userId }, body));
  }

  @Get('/../profile/address')
  getCurrentAddressProfile(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
  ): ApiResponseDto<MiniappAddressProfileDto> {
    return ok(this.applicationService.getCurrentAddressProfile({ userId }));
  }

  @Put('/../profile/address')
  async saveCurrentAddressProfile(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: MiniappAddressProfileDto,
  ): Promise<ApiResponseDto<MiniappAddressProfileDto>> {
    return ok(await this.applicationService.saveCurrentAddressProfile({ userId }, body));
  }

  @Post('attachments/prepare')
  prepareUploadAttachment(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: CreateMiniappResumeAttachmentRequestDto,
  ): ApiResponseDto<PrepareMiniappResumeAttachmentUploadResultDto> {
    return ok(this.applicationService.prepareUploadAttachment({ userId }, body));
  }

  @Post('attachments')
  async uploadAttachment(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: CreateMiniappResumeAttachmentRequestDto,
  ): Promise<ApiResponseDto<MiniappResumeAttachmentUploadResultDto>> {
    return ok(await this.applicationService.uploadAttachment({ userId }, body));
  }
}
