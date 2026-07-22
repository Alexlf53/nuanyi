import { Controller, Get, Inject, Param, Query, Req } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { EnterpriseCandidateApplicationService } from './candidate.application-service';
import {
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

  @Get(':candidateId')
  @RequireRoutePermission('enterprise.resumes.detail')
  get(
    @Param('candidateId') candidateId: string,
    @Req() request: { requestContext: RequestContext },
  ): ApiResponseDto<EnterpriseCandidateDetailDto> {
    return ok(this.candidateService.getDetail(enterpriseScope(request, this.enterpriseSessionService), candidateId));
  }
}

function enterpriseScope(request: { requestContext: RequestContext }, sessionService: EnterpriseSessionService) {
  const session = sessionService.fromRequestContext(request.requestContext);
  return {
    companyId: session.companyId,
    accountId: session.accountId ?? undefined,
  };
}
