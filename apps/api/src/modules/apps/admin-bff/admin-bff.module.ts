import { Module } from '@nestjs/common';

import { AdminCompanyOnboardingApplicationService } from '../admin/company-onboarding/company-onboarding.application-service';
import { AdminCompanyOnboardingController } from '../admin/company-onboarding/company-onboarding.controller';
import { AdminJobPostingApplicationService } from '../admin/jobs/job-posting.application-service';
import { AdminJobPostingController } from '../admin/jobs/job-posting.controller';
import { CompanyOnboardingDomainModule } from '../../domain/company-onboarding/company-onboarding.module';
import { JobsDomainModule } from '../../domain/jobs/jobs.module';
import { AuthModule } from '../../foundation/auth/auth.module';

@Module({
  imports: [AuthModule, CompanyOnboardingDomainModule, JobsDomainModule],
  controllers: [AdminCompanyOnboardingController, AdminJobPostingController],
  providers: [AdminCompanyOnboardingApplicationService, AdminJobPostingApplicationService]
})
export class AdminBffModule {}
