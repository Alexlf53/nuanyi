import { Module } from '@nestjs/common';

import { AdminApplicationLeadApplicationService } from '../admin/application-leads/application-lead.application-service';
import { AdminApplicationLeadController } from '../admin/application-leads/application-lead.controller';
import { AdminApplicationLeadResumeReadApplicationService } from '../admin/application-leads/application-lead-resume-read.application-service';
import { AdminEntityAggregationApplicationService } from '../admin/entities/entity-aggregation.application-service';
import { AdminEntityAggregationController } from '../admin/entities/entity-aggregation.controller';
import { AdminInterviewApplicationService } from '../admin/interviews/interview.application-service';
import { AdminInterviewController } from '../admin/interviews/interview.controller';
import { AdminAuthController } from '../admin/auth/auth.controller';
import { AdminCurrentAuthIdentityApplicationService } from '../admin/auth/current-auth-identity.application-service';
import { AdminCompanyMemberApplicationService } from '../admin/company-members/company-member.application-service';
import { AdminCompanyMemberController } from '../admin/company-members/company-member.controller';
import { AdminCompanyMemberPrismaRepository } from '../admin/company-members/company-member.prisma-repository';
import { AdminDisabledMemberApplicationService } from '../admin/disabled-members/disabled-member.application-service';
import { AdminDisabledMemberController } from '../admin/disabled-members/disabled-member.controller';
import { AdminDisabledMemberPrismaRepository } from '../admin/disabled-members/disabled-member.prisma-repository';
import { AdminMarketingContactLeadApplicationService } from '../admin/marketing-contact-leads/marketing-contact-lead.application-service';
import { AdminMarketingContactLeadController } from '../admin/marketing-contact-leads/marketing-contact-lead.controller';
import { AdminMemberTierApplicationService } from '../admin/member-tiers/member-tier.application-service';
import { AdminMemberTierController } from '../admin/member-tiers/member-tier.controller';
import { AdminOperationLogApplicationService } from '../admin/operation-logs/operation-log.application-service';
import { AdminOperationLogController } from '../admin/operation-logs/operation-log.controller';
import { AdminRiskEventController } from '../admin/risk-events/risk-event.controller';
import { AdminRiskEventApplicationService } from '../admin/risk-events/risk-event.application-service';
import { AdminRiskEventPrismaRepository } from '../admin/risk-events/risk-event.prisma-repository';
import { AdminRiskRuleController } from '../admin/risk-events/risk-rule.controller';
import { AdminRiskRuleApplicationService } from '../admin/risk-events/risk-rule.application-service';
import { AdminRiskRulePrismaRepository } from '../admin/risk-events/risk-rule.prisma-repository';
import { AdminSystemConfigController } from '../admin/system-config/system-config.controller';
import { AdminSystemConfigApplicationService } from '../admin/system-config/system-config.application-service';
import { AdminSystemConfigPrismaRepository } from '../admin/system-config/system-config.prisma-repository';
import { AdminRbacApplicationService } from '../admin/rbac/rbac.application-service';
import { AdminAccountController } from '../admin/rbac/admin-account.controller';
import { AdminAccountPrismaRepository } from '../admin/rbac/admin-account.prisma-repository';
import { AdminRbacController } from '../admin/rbac/rbac.controller';
import { TalentResumeReadApplicationService } from '../enterprise/talent-search/talent-resume-read.application-service';
import { MiniappProfileAvatarApplicationService } from '../miniapp/profile/profile-avatar.application-service';
import { AdminWorkbenchApplicationService } from '../admin/workbench/workbench.application-service';
import { AdminWorkbenchController } from '../admin/workbench/workbench.controller';
import { AdminCompanyOnboardingApplicationService } from '../admin/company-onboarding/company-onboarding.application-service';
import { AdminCompanyOnboardingController } from '../admin/company-onboarding/company-onboarding.controller';
import { AdminDisabilityCertificationApplicationService } from '../admin/disability-certifications/disability-certification.application-service';
import { AdminDisabilityCertificationController } from '../admin/disability-certifications/disability-certification.controller';
import { AdminJobPostingApplicationService } from '../admin/jobs/job-posting.application-service';
import { AdminJobPostingController } from '../admin/jobs/job-posting.controller';
import { ApplicationsDomainModule } from '../../domain/applications/applications.module';
import { MinimalAuthDomainModule } from '../../domain/auth/auth.module';
import { CompanyOnboardingDomainModule } from '../../domain/company-onboarding/company-onboarding.module';
import { DisabilityCertificationDomainModule } from '../../domain/disability-certification/disability-certification.module';
import { JobsDomainModule } from '../../domain/jobs/jobs.module';
import { MarketingContactLeadsDomainModule } from '../../domain/marketing-contact-leads/marketing-contact-leads.module';
import { AuditLogModule } from '../../foundation/audit-log/audit-log.module';
import { AuthModule } from '../../foundation/auth/auth.module';
import { MaterialAccessModule } from '../../foundation/files/material-access.module';
import { StationMessageModule } from '../../foundation/messages/station-message.module';

@Module({
  imports: [
    AuthModule,
    MaterialAccessModule,
    MinimalAuthDomainModule,
    AuditLogModule,
    StationMessageModule,
    CompanyOnboardingDomainModule,
    JobsDomainModule,
    ApplicationsDomainModule,
    DisabilityCertificationDomainModule,
    MarketingContactLeadsDomainModule,
  ],
  controllers: [
    AdminCompanyOnboardingController,
    AdminCompanyMemberController,
    AdminDisabledMemberController,
    AdminJobPostingController,
    AdminApplicationLeadController,
    AdminInterviewController,
    AdminAuthController,
    AdminAccountController,
    AdminRbacController,
    AdminOperationLogController,
    AdminRiskEventController,
    AdminRiskRuleController,
    AdminSystemConfigController,
    AdminDisabilityCertificationController,
    AdminMarketingContactLeadController,
    AdminMemberTierController,
    AdminWorkbenchController,
    AdminEntityAggregationController,
  ],
  providers: [
    AdminCompanyOnboardingApplicationService,
    AdminCompanyMemberApplicationService,
    AdminCompanyMemberPrismaRepository,
    AdminDisabledMemberApplicationService,
    AdminDisabledMemberPrismaRepository,
    AdminJobPostingApplicationService,
    AdminApplicationLeadApplicationService,
    AdminApplicationLeadResumeReadApplicationService,
    TalentResumeReadApplicationService,
    MiniappProfileAvatarApplicationService,
    AdminInterviewApplicationService,
    AdminAccountPrismaRepository,
    AdminRbacApplicationService,
    AdminOperationLogApplicationService,
    AdminRiskEventApplicationService,
    AdminRiskEventPrismaRepository,
    AdminRiskRuleApplicationService,
    AdminRiskRulePrismaRepository,
    AdminSystemConfigApplicationService,
    AdminSystemConfigPrismaRepository,
    AdminDisabilityCertificationApplicationService,
    AdminMarketingContactLeadApplicationService,
    AdminMemberTierApplicationService,
    AdminWorkbenchApplicationService,
    AdminEntityAggregationApplicationService,
    AdminCurrentAuthIdentityApplicationService,
  ],
})
export class AdminBffModule {}
