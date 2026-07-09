import { Controller, Get, Headers, Inject, Param, Query } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { EnterpriseCandidateApplicationService } from './candidate.application-service';
import {
  EnterpriseCandidateDetailDto,
  EnterpriseCandidateListItemDto,
  EnterpriseCandidateQueryDto,
} from './candidate.dto';

@Controller('enterprise/candidates')
export class EnterpriseCandidateController {
  constructor(
    @Inject(EnterpriseCandidateApplicationService)
    private readonly candidateService: EnterpriseCandidateApplicationService,
  ) {}

  @Get()
  list(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Query() query: EnterpriseCandidateQueryDto,
  ): ApiResponseDto<PageResponseDto<EnterpriseCandidateListItemDto>> {
    return ok(this.candidateService.list({ companyId, accountId }, query));
  }

  @Get(':candidateId')
  get(
    @Param('candidateId') candidateId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): ApiResponseDto<EnterpriseCandidateDetailDto> {
    return ok(this.candidateService.getDetail({ companyId, accountId }, candidateId));
  }
}
