import { Module } from '@nestjs/common';

import { EnterpriseCompanyOnboardingApplicationService } from '../enterprise/company-onboarding/company-onboarding.application-service';
import { EnterpriseCompanyOnboardingController } from '../enterprise/company-onboarding/company-onboarding.controller';
import { EnterpriseJobPostingApplicationService } from '../enterprise/jobs/job-posting.application-service';
import { EnterpriseJobPostingController } from '../enterprise/jobs/job-posting.controller';
import { CompanyOnboardingDomainModule } from '../../domain/company-onboarding/company-onboarding.module';
import { JobsDomainModule } from '../../domain/jobs/jobs.module';
import { AuthModule } from '../../foundation/auth/auth.module';

@Module({
  imports: [AuthModule, CompanyOnboardingDomainModule, JobsDomainModule],
  controllers: [EnterpriseCompanyOnboardingController, EnterpriseJobPostingController],
  providers: [EnterpriseCompanyOnboardingApplicationService, EnterpriseJobPostingApplicationService]
})
export class EnterpriseBffModule {}
