import { Controller, Get, Inject, Param, Query, Req } from '@nestjs/common';
import { EnterprisePublicTalentResumeDto } from '@nuanyi/shared-kernel';

import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { TalentResumeReadApplicationService } from './talent-resume-read.application-service';
import { EnterpriseResumeContactApplicationService, requireEnterpriseResumeContactField } from './enterprise-resume-contact.application-service';
import { RequestContext } from '../../../foundation/auth/request-context';

@Controller('enterprise/talent-search')
export class TalentResumeReadController {
  constructor(
    @Inject(TalentResumeReadApplicationService) private readonly service: TalentResumeReadApplicationService,
    @Inject(EnterpriseResumeContactApplicationService) private readonly contactService: EnterpriseResumeContactApplicationService,
  ) {}

  @Get('candidates/:candidateId/resume')
  @RequireRoutePermission('enterprise.talentSearch.resume')
  async get(@Param('candidateId') candidateId: string): Promise<ApiResponseDto<EnterprisePublicTalentResumeDto>> {
    return ok(await this.service.get(candidateId));
  }

  @Get('candidates/:candidateId/resume/contact')
  @RequireRoutePermission('enterprise.talentSearch.resume')
  async revealContact(
    @Param('candidateId') candidateId: string,
    @Query('field') field: string | undefined,
    @Req() request: { requestContext: RequestContext },
  ) {
    return ok(await this.contactService.reveal(candidateId, requireEnterpriseResumeContactField(field), request.requestContext));
  }
}
