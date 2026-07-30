import { Controller, Get, Inject, Param } from '@nestjs/common';
import { EnterprisePublicTalentResumeDto } from '@nuanyi/shared-kernel';

import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { TalentResumeReadApplicationService } from './talent-resume-read.application-service';

@Controller('enterprise/talent-search')
export class TalentResumeReadController {
  constructor(@Inject(TalentResumeReadApplicationService) private readonly service: TalentResumeReadApplicationService) {}

  @Get('candidates/:candidateId/resume')
  @RequireRoutePermission('enterprise.talentSearch.resume')
  async get(@Param('candidateId') candidateId: string): Promise<ApiResponseDto<EnterprisePublicTalentResumeDto>> {
    return ok(await this.service.get(candidateId));
  }
}
