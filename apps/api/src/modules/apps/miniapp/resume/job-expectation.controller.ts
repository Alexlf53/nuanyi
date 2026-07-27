import { Body, Controller, Delete, Get, Inject, Param, Post, Put, Query, Req } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { MiniappResumeApplicationService } from './resume.application-service';
import {
  MiniappJobExpectationsDto,
  parseMiniappJobExpectationWriteDto,
} from './resume.dto';
import { RequestContext } from '../../../foundation/auth/request-context';
import { MiniappSessionService } from '../../../foundation/auth/miniapp-session.service';
import { StandardJobCatalogApplicationService } from '../../../foundation/dictionaries/standard-job-catalog.application-service';
import type { StandardJobCatalogListDto, StandardJobCatalogQueryDto } from '@nuanyi/shared-kernel';

@Controller('miniapp/job-expectations')
export class MiniappJobExpectationController {
  constructor(
    @Inject(MiniappResumeApplicationService)
    private readonly applicationService: MiniappResumeApplicationService,
    @Inject(MiniappSessionService) private readonly miniappSessionService: MiniappSessionService,
    @Inject(StandardJobCatalogApplicationService) private readonly standardJobs: StandardJobCatalogApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('miniapp.jobExpectations.list')
  list(@Req() request: { requestContext: RequestContext }): Promise<ApiResponseDto<MiniappJobExpectationsDto>> {
    return this.applicationService.listJobExpectations({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }).then(ok);
  }

  @Get('standard-jobs')
  @RequireRoutePermission('miniapp.jobExpectations.list')
  searchStandardJobs(
    @Req() request: { requestContext: RequestContext },
    @Query() query: StandardJobCatalogQueryDto,
  ): ApiResponseDto<StandardJobCatalogListDto> {
    this.miniappSessionService.fromRequestContext(request.requestContext);
    return ok(this.standardJobs.list(query));
  }

  @Post()
  @RequireRoutePermission('miniapp.jobExpectations.create')
  async create(
    @Req() request: { requestContext: RequestContext },
    @Body() body: unknown,
  ): Promise<ApiResponseDto<MiniappJobExpectationsDto>> {
    return ok(await this.applicationService.createJobExpectation({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }, parseMiniappJobExpectationWriteDto(body)));
  }

  @Put(':expectationId')
  @RequireRoutePermission('miniapp.jobExpectations.update')
  async update(
    @Req() request: { requestContext: RequestContext },
    @Param('expectationId') expectationId: string,
    @Body() body: unknown,
  ): Promise<ApiResponseDto<MiniappJobExpectationsDto>> {
    return ok(await this.applicationService.updateJobExpectation({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }, expectationId, parseMiniappJobExpectationWriteDto(body)));
  }

  @Put(':expectationId/current')
  @RequireRoutePermission('miniapp.jobExpectations.setCurrent')
  async setCurrent(
    @Req() request: { requestContext: RequestContext },
    @Param('expectationId') expectationId: string,
  ): Promise<ApiResponseDto<MiniappJobExpectationsDto>> {
    return ok(await this.applicationService.setCurrentJobExpectation({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }, expectationId));
  }

  @Delete(':expectationId')
  @RequireRoutePermission('miniapp.jobExpectations.delete')
  async delete(
    @Req() request: { requestContext: RequestContext },
    @Param('expectationId') expectationId: string,
  ): Promise<ApiResponseDto<MiniappJobExpectationsDto>> {
    return ok(await this.applicationService.deleteJobExpectation({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }, expectationId));
  }
}
