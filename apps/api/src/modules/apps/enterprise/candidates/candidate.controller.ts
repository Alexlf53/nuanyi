import { Controller, Get, Inject, Param, Post, Query, Req } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { EnterpriseCandidateApplicationService } from './candidate.application-service';
import { EnterpriseCandidateByJobApplicationService } from './candidate-by-job.application-service';
import { EnterpriseCandidateShortlistApplicationService } from './candidate-shortlist.application-service';
import {
  EnterpriseCandidateByJobListResponseDto,
  EnterpriseCandidateByJobDetailDto,
  EnterpriseCandidateByJobQueryDto,
  EnterpriseCandidateByJobShortlistDto,
  EnterpriseCandidateByJobShortlistWriteResponseDto,
  EnterpriseCandidateDetailDto,
  EnterpriseCandidateListItemDto,
  EnterpriseCandidateQueryDto,
} from './candidate.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';
import { EnterpriseSessionService } from '../../../foundation/auth/enterprise-session.service';

@Controller('enterprise/candidates')
export class EnterpriseCandidateController {
  constructor(
    @Inject(EnterpriseCandidateApplicationService)
    private readonly candidateService: EnterpriseCandidateApplicationService,
    @Inject(EnterpriseCandidateByJobApplicationService)
    private readonly candidateByJobService: EnterpriseCandidateByJobApplicationService,
    @Inject(EnterpriseCandidateShortlistApplicationService)
    private readonly candidateShortlistService: EnterpriseCandidateShortlistApplicationService,
    @Inject(EnterpriseSessionService) private readonly enterpriseSessionService: EnterpriseSessionService,
  ) {}

  @Get()
  @RequireRoutePermission('enterprise.resumes.list')
  async list(
    @Req() request: { requestContext: RequestContext },
    @Query() query: EnterpriseCandidateQueryDto,
  ): Promise<ApiResponseDto<PageResponseDto<EnterpriseCandidateListItemDto>>> {
    return ok(await this.candidateService.list(enterpriseScope(request, this.enterpriseSessionService), query));
  }

  @Get('by-job')
  @RequireRoutePermission('enterprise.resumes.list')
  async listByJob(
    @Req() request: { requestContext: RequestContext },
    @Query() query: EnterpriseCandidateByJobQueryDto,
  ): Promise<ApiResponseDto<EnterpriseCandidateByJobListResponseDto>> {
    return ok(await this.candidateByJobService.list(enterpriseScope(request, this.enterpriseSessionService), query));
  }

  @Get('by-job/:candidateId')
  @RequireRoutePermission('enterprise.resumes.detail')
  async getByJobDetail(
    @Param('candidateId') candidateId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<EnterpriseCandidateByJobDetailDto>> {
    return ok(await this.candidateByJobService.getDetail(
      enterpriseScope(request, this.enterpriseSessionService),
      candidateId,
    ));
  }

  @Post('by-job/:candidateId/shortlist')
  @RequireRoutePermission('enterprise.resumes.shortlist')
  async shortlistByJobCandidate(
    @Param('candidateId') candidateId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<EnterpriseCandidateByJobShortlistWriteResponseDto>> {
    return ok(await this.candidateShortlistService.create(
      enterpriseScope(request, this.enterpriseSessionService),
      candidateId,
    ));
  }

  @Get('by-job/:candidateId/shortlist')
  @RequireRoutePermission('enterprise.resumes.detail')
  async getByJobCandidateShortlist(
    @Param('candidateId') candidateId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<EnterpriseCandidateByJobShortlistDto>> {
    return ok(await this.candidateShortlistService.get(
      enterpriseScope(request, this.enterpriseSessionService),
      candidateId,
    ));
  }

  @Get(':candidateId')
  @RequireRoutePermission('enterprise.resumes.detail')
  async get(
    @Param('candidateId') candidateId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<EnterpriseCandidateDetailDto>> {
    return ok(await this.candidateService.getDetail(enterpriseScope(request, this.enterpriseSessionService), candidateId));
  }
}

function enterpriseScope(request: { requestContext: RequestContext }, sessionService: EnterpriseSessionService) {
  const session = sessionService.fromRequestContext(request.requestContext);
  return {
    companyId: session.companyId,
    accountId: session.accountId ?? undefined,
  };
}
