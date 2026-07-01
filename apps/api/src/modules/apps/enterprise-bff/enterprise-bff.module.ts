import { Module } from '@nestjs/common';

import { EnterpriseCompanyOnboardingApplicationService } from '../enterprise/company-onboarding/company-onboarding.application-service';
import { EnterpriseCompanyOnboardingController } from '../enterprise/company-onboarding/company-onboarding.controller';
import { EnterpriseApplicationApplicationService } from '../enterprise/applications/application.application-service';
import { EnterpriseApplicationController } from '../enterprise/applications/application.controller';
import { EnterpriseJobPostingApplicationService } from '../enterprise/jobs/job-posting.application-service';
import { EnterpriseJobPostingController } from '../enterprise/jobs/job-posting.controller';
import { CompanyOnboardingDomainModule } from '../../domain/company-onboarding/company-onboarding.module';
import { ApplicationsDomainModule } from '../../domain/applications/applications.module';
import { JobsDomainModule } from '../../domain/jobs/jobs.module';
import { AuthModule } from '../../foundation/auth/auth.module';

@Module({
  imports: [AuthModule, CompanyOnboardingDomainModule, JobsDomainModule, ApplicationsDomainModule],
  controllers: [EnterpriseCompanyOnboardingController, EnterpriseJobPostingController, EnterpriseApplicationController],
  providers: [
    EnterpriseCompanyOnboardingApplicationService,
    EnterpriseJobPostingApplicationService,
    EnterpriseApplicationApplicationService,
  ],
})
export class EnterpriseBffModule {}
