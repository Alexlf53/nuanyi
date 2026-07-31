import { Controller, Get, Inject, Param, Query, Req } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { EnterpriseCandidateApplicationService } from './candidate.application-service';
import { EnterpriseCandidateByJobApplicationService } from './candidate-by-job.application-service';
import {
  EnterpriseCandidateByJobListResponseDto,
  EnterpriseCandidateByJobDetailDto,
  EnterpriseCandidateByJobQueryDto,
  EnterpriseCandidateDetailDto,
  EnterpriseCandidateListItemDto,
  EnterpriseCandidateQueryDto,
} from './candidate.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';
import { EnterpriseSessionService } from '../../../foundation/auth/enterprise-session.service';
import { EnterpriseResumeContactApplicationService, requireEnterpriseResumeContactField } from '../talent-search/enterprise-resume-contact.application-service';

@Controller('enterprise/candidates')
export class EnterpriseCandidateController {
  constructor(
    @Inject(EnterpriseCandidateApplicationService)
    private readonly candidateService: EnterpriseCandidateApplicationService,
    @Inject(EnterpriseCandidateByJobApplicationService)
    private readonly candidateByJobService: EnterpriseCandidateByJobApplicationService,
    @Inject(EnterpriseSessionService) private readonly enterpriseSessionService: EnterpriseSessionService,
    @Inject(EnterpriseResumeContactApplicationService) private readonly contactService: EnterpriseResumeContactApplicationService,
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

  @Get(':candidateId')
  @RequireRoutePermission('enterprise.resumes.detail')
  async get(
    @Param('candidateId') candidateId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<EnterpriseCandidateDetailDto>> {
    return ok(await this.candidateService.getDetail(enterpriseScope(request, this.enterpriseSessionService), candidateId));
  }

  @Get(':candidateId/contact')
  @RequireRoutePermission('enterprise.resumes.detail')
  async revealContact(
    @Param('candidateId') candidateId: string,
    @Query('field') field: string | undefined,
    @Req() request: { requestContext: RequestContext },
  ) {
    return ok(await this.contactService.reveal(candidateId, requireEnterpriseResumeContactField(field), request.requestContext));
  }
}

function enterpriseScope(request: { requestContext: RequestContext }, sessionService: EnterpriseSessionService) {
  const session = sessionService.fromRequestContext(request.requestContext);
  return {
    companyId: session.companyId,
    accountId: session.accountId ?? undefined,
  };
}
