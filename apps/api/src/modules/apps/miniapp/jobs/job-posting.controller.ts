import { Controller, Get, Inject, Param, Query, Req } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { MiniappJobPostingApplicationService } from './job-posting.application-service';
import { MiniappJobPostingDto, MiniappJobPostingQueryDto } from './job-posting.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';

@Controller('miniapp/jobs')
export class MiniappJobPostingController {
  constructor(
    @Inject(MiniappJobPostingApplicationService)
    private readonly applicationService: MiniappJobPostingApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('miniapp.jobs.list')
  async list(
    @Query() query: MiniappJobPostingQueryDto,
    @Req() request: { requestContext?: RequestContext },
  ): Promise<ApiResponseDto<PageResponseDto<MiniappJobPostingDto>>> {
    return ok(await this.applicationService.list(query, request.requestContext));
  }

  @Get(':jobId')
  @RequireRoutePermission('miniapp.jobs.detail')
  async get(
    @Param('jobId') jobId: string,
    @Req() request: { requestContext?: RequestContext },
  ): Promise<ApiResponseDto<MiniappJobPostingDto>> {
    return ok(await this.applicationService.get(jobId, request.requestContext));
  }
}
