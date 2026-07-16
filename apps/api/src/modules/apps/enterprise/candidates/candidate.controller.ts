import { Controller, Get, Headers, Inject, Param, Query } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { EnterpriseCandidateApplicationService } from './candidate.application-service';
import {
  EnterpriseCandidateDetailDto,
  EnterpriseCandidateListItemDto,
  EnterpriseCandidateQueryDto,
} from './candidate.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';

@Controller('enterprise/candidates')
export class EnterpriseCandidateController {
  constructor(
    @Inject(EnterpriseCandidateApplicationService)
    private readonly candidateService: EnterpriseCandidateApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('enterprise.resumes.list')
  async list(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Query() query: EnterpriseCandidateQueryDto,
  ): Promise<ApiResponseDto<PageResponseDto<EnterpriseCandidateListItemDto>>> {
    return ok(await this.candidateService.list({ companyId, accountId }, query));
  }

  @Get(':candidateId')
  @RequireRoutePermission('enterprise.resumes.detail')
  get(
    @Param('candidateId') candidateId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): ApiResponseDto<EnterpriseCandidateDetailDto> {
    return ok(this.candidateService.getDetail({ companyId, accountId }, candidateId));
  }
}
