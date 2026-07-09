import { Module } from '@nestjs/common';

import { EnterpriseCompanyOnboardingApplicationService } from '../enterprise/company-onboarding/company-onboarding.application-service';
import { EnterpriseCompanyOnboardingController } from '../enterprise/company-onboarding/company-onboarding.controller';
import { EnterpriseApplicationApplicationService } from '../enterprise/applications/application.application-service';
import { EnterpriseApplicationController } from '../enterprise/applications/application.controller';
import { EnterpriseInterviewApplicationService } from '../enterprise/interviews/interview.application-service';
import { EnterpriseInterviewController } from '../enterprise/interviews/interview.controller';
import { EnterpriseJobPostingApplicationService } from '../enterprise/jobs/job-posting.application-service';
import { EnterpriseJobPostingController } from '../enterprise/jobs/job-posting.controller';
import { EnterpriseStandardJobCatalogApplicationService } from '../enterprise/standard-job-catalog/standard-job-catalog.application-service';
import { EnterpriseStandardJobCatalogController } from '../enterprise/standard-job-catalog/standard-job-catalog.controller';
import { CompanyOnboardingDomainModule } from '../../domain/company-onboarding/company-onboarding.module';
import { ApplicationsDomainModule } from '../../domain/applications/applications.module';
import { JobsDomainModule } from '../../domain/jobs/jobs.module';
import { AuthModule } from '../../foundation/auth/auth.module';
import { MaterialAccessModule } from '../../foundation/files/material-access.module';

@Module({
  imports: [AuthModule, CompanyOnboardingDomainModule, JobsDomainModule, ApplicationsDomainModule, MaterialAccessModule],
  controllers: [
    EnterpriseCompanyOnboardingController,
    EnterpriseJobPostingController,
    EnterpriseApplicationController,
    EnterpriseInterviewController,
    EnterpriseStandardJobCatalogController,
  ],
  providers: [
    EnterpriseCompanyOnboardingApplicationService,
    EnterpriseJobPostingApplicationService,
    EnterpriseApplicationApplicationService,
    EnterpriseInterviewApplicationService,
    EnterpriseStandardJobCatalogApplicationService,
  ],
})
export class EnterpriseBffModule {}
