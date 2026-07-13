import { Controller, Get, Inject, Param, Query } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { MiniappJobPostingApplicationService } from './job-posting.application-service';
import { MiniappJobPostingDto, MiniappJobPostingQueryDto } from './job-posting.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';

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
  ): Promise<ApiResponseDto<PageResponseDto<MiniappJobPostingDto>>> {
    return ok(await this.applicationService.list(query));
  }

  @Get(':jobId')
  @RequireRoutePermission('miniapp.jobs.detail')
  async get(@Param('jobId') jobId: string): Promise<ApiResponseDto<MiniappJobPostingDto>> {
    return ok(await this.applicationService.get(jobId));
  }
}
