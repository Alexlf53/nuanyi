import { Body, Controller, Delete, Get, Headers, Inject, Param, Post, Put } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { MiniappResumeApplicationService } from './resume.application-service';
import {
  MiniappJobExpectationsDto,
  parseMiniappJobExpectationWriteDto,
} from './resume.dto';

@Controller('miniapp/job-expectations')
export class MiniappJobExpectationController {
  constructor(
    @Inject(MiniappResumeApplicationService)
    private readonly applicationService: MiniappResumeApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('miniapp.jobExpectations.list')
  list(@Headers('x-miniapp-session-user-id') userId: string | undefined): Promise<ApiResponseDto<MiniappJobExpectationsDto>> {
    return this.applicationService.listJobExpectations({ userId }).then(ok);
  }

  @Post()
  @RequireRoutePermission('miniapp.jobExpectations.create')
  async create(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: unknown,
  ): Promise<ApiResponseDto<MiniappJobExpectationsDto>> {
    return ok(await this.applicationService.createJobExpectation({ userId }, parseMiniappJobExpectationWriteDto(body)));
  }

  @Put(':expectationId')
  @RequireRoutePermission('miniapp.jobExpectations.update')
  async update(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Param('expectationId') expectationId: string,
    @Body() body: unknown,
  ): Promise<ApiResponseDto<MiniappJobExpectationsDto>> {
    return ok(await this.applicationService.updateJobExpectation({ userId }, expectationId, parseMiniappJobExpectationWriteDto(body)));
  }

  @Put(':expectationId/current')
  @RequireRoutePermission('miniapp.jobExpectations.setCurrent')
  async setCurrent(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Param('expectationId') expectationId: string,
  ): Promise<ApiResponseDto<MiniappJobExpectationsDto>> {
    return ok(await this.applicationService.setCurrentJobExpectation({ userId }, expectationId));
  }

  @Delete(':expectationId')
  @RequireRoutePermission('miniapp.jobExpectations.delete')
  async delete(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Param('expectationId') expectationId: string,
  ): Promise<ApiResponseDto<MiniappJobExpectationsDto>> {
    return ok(await this.applicationService.deleteJobExpectation({ userId }, expectationId));
  }
}
