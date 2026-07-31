import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { EnterpriseResumeContactField, EnterpriseResumeContactRevealResponseDto } from '@nuanyi/shared-kernel';
import { createDataScopeDeniedException } from '../../../foundation/auth/data-scope-policy';
import { EnterpriseSessionService } from '../../../foundation/auth/enterprise-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { CandidateProfilePrismaRepository } from '../../../domain/applications/candidate-profile.prisma-repository';

@Injectable()
export class EnterpriseResumeContactApplicationService {
  constructor(
    @Inject(CandidateProfilePrismaRepository) private readonly candidateProfiles: CandidateProfilePrismaRepository,
    @Inject(EnterpriseSessionService) private readonly enterpriseSession: EnterpriseSessionService,
  ) {}

  async reveal(candidateId: string, field: EnterpriseResumeContactField, requestContext: RequestContext): Promise<EnterpriseResumeContactRevealResponseDto> {
    const session = this.enterpriseSession.fromRequestContext(requestContext);
    const result = await this.candidateProfiles.getEnterpriseResumeContact(candidateId, session.companyId, field);
    if (result.kind === 'not_found' || result.kind === 'empty') throw new NotFoundException('联系方式不存在');
    if (result.kind === 'forbidden') throw createDataScopeDeniedException();
    return { candidateId, field, value: result.value };
  }
}

export function requireEnterpriseResumeContactField(value: string | undefined): EnterpriseResumeContactField {
  if (value === 'mobile' || value === 'wechat') return value;
  throw new BadRequestException('联系方式字段无效');
}
