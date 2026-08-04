import { HttpException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { EnterprisePublicTalentResumeDto, PlatformRoleCode } from '@nuanyi/shared-kernel';

import { ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { assertPlatformLeadReadScope } from '../../../foundation/auth/data-scope-policy';
import { RequestContext } from '../../../foundation/auth/request-context';
import { TalentResumeReadApplicationService } from '../../enterprise/talent-search/talent-resume-read.application-service';
import { MiniappProfileAvatarApplicationService } from '../../miniapp/profile/profile-avatar.application-service';

@Injectable()
export class AdminApplicationLeadResumeReadApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly domainService: ResumeLeadDomainService,
    @Inject(AdminSessionService)
    private readonly adminSessionService: AdminSessionService,
    @Inject(TalentResumeReadApplicationService)
    private readonly talentResumeReadService: TalentResumeReadApplicationService,
    @Inject(MiniappProfileAvatarApplicationService)
    private readonly profileAvatarService: MiniappProfileAvatarApplicationService,
  ) {}

  async get(requestContext: RequestContext, leadId: string): Promise<EnterprisePublicTalentResumeDto> {
    try {
      const session = this.adminSessionService.fromRequestContext(requestContext);
      const { lead } = await this.domainService.getAdminLeadRead({
        accountId: requestContext.actor.accountId,
        isServiceStaff: requestContext.roles.includes(PlatformRoleCode.ServiceStaff),
      }, leadId);
      assertPlatformLeadReadScope(session, lead);

      const resume = await this.talentResumeReadService.get(lead.userId, true);
      return resume.avatarUrl
        ? { ...resume, avatarUrl: `/api/v1/admin/application-leads/${encodeURIComponent(leadId)}/resume/avatar` }
        : resume;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      if (error instanceof Error && (error.message === 'Lead not found' || error.message === 'Application not found')) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }

  async readAvatar(requestContext: RequestContext, leadId: string) {
    try {
      const session = this.adminSessionService.fromRequestContext(requestContext);
      const { lead } = await this.domainService.getAdminLeadRead({
        accountId: requestContext.actor.accountId,
        isServiceStaff: requestContext.roles.includes(PlatformRoleCode.ServiceStaff),
      }, leadId);
      assertPlatformLeadReadScope(session, lead);

      return this.profileAvatarService.readFileByUserId(lead.userId);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      if (error instanceof Error && (error.message === 'Lead not found' || error.message === 'Application not found')) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }
}
