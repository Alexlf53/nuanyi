import { Module } from '@nestjs/common';

import { AdminApplicationLeadApplicationService } from '../admin/application-leads/application-lead.application-service';
import { AdminApplicationLeadController } from '../admin/application-leads/application-lead.controller';
import { AdminCompanyOnboardingApplicationService } from '../admin/company-onboarding/company-onboarding.application-service';
import { AdminCompanyOnboardingController } from '../admin/company-onboarding/company-onboarding.controller';
import { AdminDisabilityCertificationApplicationService } from '../admin/disability-certifications/disability-certification.application-service';
import { AdminDisabilityCertificationController } from '../admin/disability-certifications/disability-certification.controller';
import { AdminJobPostingApplicationService } from '../admin/jobs/job-posting.application-service';
import { AdminJobPostingController } from '../admin/jobs/job-posting.controller';
import { ApplicationsDomainModule } from '../../domain/applications/applications.module';
import { CompanyOnboardingDomainModule } from '../../domain/company-onboarding/company-onboarding.module';
import { DisabilityCertificationDomainModule } from '../../domain/disability-certification/disability-certification.module';
import { JobsDomainModule } from '../../domain/jobs/jobs.module';
import { AuthModule } from '../../foundation/auth/auth.module';

@Module({
  imports: [
    AuthModule,
    CompanyOnboardingDomainModule,
    JobsDomainModule,
    ApplicationsDomainModule,
    DisabilityCertificationDomainModule,
  ],
  controllers: [
    AdminCompanyOnboardingController,
    AdminJobPostingController,
    AdminApplicationLeadController,
    AdminDisabilityCertificationController,
  ],
  providers: [
    AdminCompanyOnboardingApplicationService,
    AdminJobPostingApplicationService,
    AdminApplicationLeadApplicationService,
    AdminDisabilityCertificationApplicationService,
  ],
})
export class AdminBffModule {}
