import { Body, Controller, Delete, Get, Inject, Param, Post, Query, Req } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { RequestContext } from '../../../foundation/auth/request-context';
import { EnterpriseJobPostingApplicationService } from './job-posting.application-service';
import {
  EnterpriseJobPostingDto,
  EnterpriseJobPostingListQuery,
  EnterpriseJobPostingListResponseDto,
  EnterpriseJobBatchPublishRequestDto,
  EnterpriseJobBatchPublishResponseDto,
  SaveEnterpriseJobDraftRequestDto,
} from './job-posting.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';

@Controller('enterprise/jobs')
export class EnterpriseJobPostingController {
  constructor(
    @Inject(EnterpriseJobPostingApplicationService)
    private readonly applicationService: EnterpriseJobPostingApplicationService,
  ) {}

  @Post('drafts')
  @RequireRoutePermission('enterprise.jobs.saveDraft')
  async saveDraft(
    @Req() request: { requestContext: RequestContext },
    @Body() body: SaveEnterpriseJobDraftRequestDto,
  ): Promise<ApiResponseDto<EnterpriseJobPostingDto>> {
    return ok(await this.applicationService.saveDraft(request.requestContext, body));
  }

  @Post(':jobId/submit')
  @RequireRoutePermission('enterprise.jobs.submit')
  async submit(
    @Param('jobId') jobId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<EnterpriseJobPostingDto>> {
    return ok(await this.applicationService.submit(jobId, request.requestContext));
  }

  @Get()
  @RequireRoutePermission('enterprise.jobs.list')
  async list(
    @Req() request: { requestContext: RequestContext },
    @Query() query: EnterpriseJobPostingListQuery,
  ): Promise<ApiResponseDto<EnterpriseJobPostingListResponseDto>> {
    return ok(await this.applicationService.list(request.requestContext, query));
  }

  @Get(':jobId')
  @RequireRoutePermission('enterprise.jobs.detail')
  async get(
    @Param('jobId') jobId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<EnterpriseJobPostingDto>> {
    return ok(await this.applicationService.get(jobId, request.requestContext));
  }

  @Post('batch-publish')
  @RequireRoutePermission('enterprise.jobs.publish')
  async batchPublish(
    @Req() request: { requestContext: RequestContext },
    @Body() body: EnterpriseJobBatchPublishRequestDto,
  ): Promise<ApiResponseDto<EnterpriseJobBatchPublishResponseDto>> {
    return ok(await this.applicationService.batchPublish(body, request.requestContext));
  }

  @Post(':jobId/publish')
  @RequireRoutePermission('enterprise.jobs.publish')
  async publish(
    @Param('jobId') jobId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<EnterpriseJobPostingDto>> {
    return ok(await this.applicationService.publish(jobId, request.requestContext));
  }

  @Post(':jobId/offline')
  @RequireRoutePermission('enterprise.jobs.offline')
  async offline(
    @Param('jobId') jobId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<EnterpriseJobPostingDto>> {
    return ok(await this.applicationService.offline(jobId, request.requestContext));
  }

  @Delete(':jobId')
  @RequireRoutePermission('enterprise.jobs.delete')
  async delete(
    @Param('jobId') jobId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<{ deleted: true }>> {
    await this.applicationService.delete(jobId, request.requestContext);

    return ok({ deleted: true });
  }
}
