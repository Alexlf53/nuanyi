import { Module } from '@nestjs/common';

import { EnterpriseCompanyOnboardingApplicationService } from '../enterprise/company-onboarding/company-onboarding.application-service';
import { EnterpriseCompanyOnboardingController } from '../enterprise/company-onboarding/company-onboarding.controller';
import { EnterpriseCompanyAlbumApplicationService } from '../enterprise/company-album/company-album.application-service';
import { EnterpriseCompanyAlbumController } from '../enterprise/company-album/company-album.controller';
import { CompanyAlbumPrismaRepository } from '../../foundation/files/company-album.prisma-repository';
import { EnterpriseMemberGradeApplicationService } from '../enterprise/member-grade/member-grade.application-service';
import { EnterpriseMemberGradeController } from '../enterprise/member-grade/member-grade.controller';
import { EnterpriseApplicationApplicationService } from '../enterprise/applications/application.application-service';
import { EnterpriseApplicationController } from '../enterprise/applications/application.controller';
import { EnterpriseAuthController } from '../enterprise/auth/auth.controller';
import { EnterpriseCandidateApplicationService } from '../enterprise/candidates/candidate.application-service';
import { EnterpriseCandidateController } from '../enterprise/candidates/candidate.controller';
import { EnterpriseInterviewApplicationService } from '../enterprise/interviews/interview.application-service';
import { EnterpriseInterviewController } from '../enterprise/interviews/interview.controller';
import { EnterpriseJobPostingApplicationService } from '../enterprise/jobs/job-posting.application-service';
import { EnterpriseJobPostingController } from '../enterprise/jobs/job-posting.controller';
import { EnterpriseRbacApplicationService } from '../enterprise/rbac/rbac.application-service';
import { EnterpriseRbacController } from '../enterprise/rbac/rbac.controller';
import { EnterpriseAccountPrismaRepository } from '../enterprise/rbac/enterprise-account.prisma-repository';
import { EnterpriseStandardJobCatalogApplicationService } from '../enterprise/standard-job-catalog/standard-job-catalog.application-service';
import { EnterpriseStandardJobCatalogController } from '../enterprise/standard-job-catalog/standard-job-catalog.controller';
import { EnterpriseWorkbenchApplicationService } from '../enterprise/workbench/workbench.application-service';
import { EnterpriseWorkbenchController } from '../enterprise/workbench/workbench.controller';
import { CompanyOnboardingDomainModule } from '../../domain/company-onboarding/company-onboarding.module';
import { ApplicationsDomainModule } from '../../domain/applications/applications.module';
import { MinimalAuthDomainModule } from '../../domain/auth/auth.module';
import { JobsDomainModule } from '../../domain/jobs/jobs.module';
import { AuditLogModule } from '../../foundation/audit-log/audit-log.module';
import { AuthModule } from '../../foundation/auth/auth.module';
import { MaterialAccessModule } from '../../foundation/files/material-access.module';
import { StationMessageModule } from '../../foundation/messages/station-message.module';

@Module({
  imports: [
    AuthModule,
    AuditLogModule,
    MinimalAuthDomainModule,
    CompanyOnboardingDomainModule,
    JobsDomainModule,
    ApplicationsDomainModule,
    MaterialAccessModule,
    StationMessageModule,
  ],
  controllers: [
    EnterpriseCompanyOnboardingController,
    EnterpriseCompanyAlbumController,
    EnterpriseMemberGradeController,
    EnterpriseJobPostingController,
    EnterpriseApplicationController,
    EnterpriseAuthController,
    EnterpriseCandidateController,
    EnterpriseInterviewController,
    EnterpriseStandardJobCatalogController,
    EnterpriseRbacController,
    EnterpriseWorkbenchController,
  ],
  providers: [
    EnterpriseCompanyOnboardingApplicationService,
    EnterpriseCompanyAlbumApplicationService,
    CompanyAlbumPrismaRepository,
    EnterpriseMemberGradeApplicationService,
    EnterpriseJobPostingApplicationService,
    EnterpriseApplicationApplicationService,
    EnterpriseCandidateApplicationService,
    EnterpriseInterviewApplicationService,
    EnterpriseStandardJobCatalogApplicationService,
    EnterpriseRbacApplicationService,
    EnterpriseAccountPrismaRepository,
    EnterpriseWorkbenchApplicationService,
  ],
})
export class EnterpriseBffModule {}
