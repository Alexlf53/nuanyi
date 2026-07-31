import { Module } from '@nestjs/common';

import { EnterpriseCompanyOnboardingApplicationService } from '../enterprise/company-onboarding/company-onboarding.application-service';
import { EnterpriseCompanyOnboardingController } from '../enterprise/company-onboarding/company-onboarding.controller';
import { EnterpriseCompanyProfileContentController } from '../enterprise/company-profile-content/company-profile-content.controller';
import { EnterpriseCompanyProfileContentApplicationService } from '../enterprise/company-profile-content/company-profile-content.application-service';
import { CompanyProfileContentRepository } from '../enterprise/company-profile-content/company-profile-content.repository';
import { EnterpriseCompanyAlbumApplicationService } from '../enterprise/company-album/company-album.application-service';
import { EnterpriseCompanyAlbumController } from '../enterprise/company-album/company-album.controller';
import { CompanyAlbumPrismaRepository } from '../../foundation/files/company-album.prisma-repository';
import { EnterpriseMemberGradeApplicationService } from '../enterprise/member-grade/member-grade.application-service';
import { EnterpriseMemberGradeController } from '../enterprise/member-grade/member-grade.controller';
import { EnterpriseApplicationApplicationService } from '../enterprise/applications/application.application-service';
import { EnterpriseApplicationController } from '../enterprise/applications/application.controller';
import { EnterpriseAuthController } from '../enterprise/auth/auth.controller';
import { EnterpriseCurrentAuthIdentityApplicationService } from '../enterprise/auth/current-auth-identity.application-service';
import { EnterpriseCandidateApplicationService } from '../enterprise/candidates/candidate.application-service';
import { EnterpriseCandidateByJobApplicationService } from '../enterprise/candidates/candidate-by-job.application-service';
import { EnterpriseCandidateJobSearchRepository } from '../enterprise/candidates/candidate-job-search.repository';
import { EnterpriseCandidateController } from '../enterprise/candidates/candidate.controller';
import { TalentKeywordSearchController } from '../enterprise/talent-search/talent-keyword-search.controller';
import { TalentResumeReadController } from '../enterprise/talent-search/talent-resume-read.controller';
import { TalentResumeReadApplicationService } from '../enterprise/talent-search/talent-resume-read.application-service';
import { EnterpriseResumeContactApplicationService } from '../enterprise/talent-search/enterprise-resume-contact.application-service';
import { TalentKeywordSearchApplicationService } from '../enterprise/talent-search/talent-keyword-search.application-service';
import { TalentKeywordSearchRepository } from '../enterprise/talent-search/talent-keyword-search.repository';
import { EnterpriseInterviewApplicationService } from '../enterprise/interviews/interview.application-service';
import { EnterpriseInterviewController } from '../enterprise/interviews/interview.controller';
import { EnterpriseJobPostingApplicationService } from '../enterprise/jobs/job-posting.application-service';
import { EnterpriseJobPostingController } from '../enterprise/jobs/job-posting.controller';
import { EnterpriseJobAddressBookApplicationService } from '../enterprise/jobs/job-address-book.application-service';
import { EnterpriseJobAddressBookController } from '../enterprise/jobs/job-address-book.controller';
import { EnterpriseJobCatalogApplicationService } from '../enterprise/job-catalog/job-catalog.application-service';
import { EnterpriseJobCatalogController } from '../enterprise/job-catalog/job-catalog.controller';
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
import { DatabaseModule } from '../../foundation/database/database.module';
import { DictionariesModule } from '../../foundation/dictionaries/dictionaries.module';
import { EnterpriseCompanyAuthGuard } from './enterprise-company-auth.guard';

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
    DatabaseModule,
    DictionariesModule,
  ],
  controllers: [
    EnterpriseCompanyOnboardingController,
    EnterpriseCompanyProfileContentController,
    EnterpriseCompanyAlbumController,
    EnterpriseMemberGradeController,
    EnterpriseJobPostingController,
    EnterpriseJobAddressBookController,
    EnterpriseJobCatalogController,
    EnterpriseApplicationController,
    EnterpriseAuthController,
    EnterpriseCandidateController,
    TalentKeywordSearchController,
    TalentResumeReadController,
    EnterpriseInterviewController,
    EnterpriseStandardJobCatalogController,
    EnterpriseRbacController,
    EnterpriseWorkbenchController,
  ],
  providers: [
    EnterpriseCompanyOnboardingApplicationService,
    EnterpriseCompanyProfileContentApplicationService,
    CompanyProfileContentRepository,
    EnterpriseCompanyAlbumApplicationService,
    CompanyAlbumPrismaRepository,
    EnterpriseMemberGradeApplicationService,
    EnterpriseJobPostingApplicationService,
    EnterpriseJobAddressBookApplicationService,
    EnterpriseJobCatalogApplicationService,
    EnterpriseApplicationApplicationService,
    EnterpriseCurrentAuthIdentityApplicationService,
    EnterpriseCandidateApplicationService,
    EnterpriseCandidateByJobApplicationService,
    EnterpriseCandidateJobSearchRepository,
    TalentKeywordSearchApplicationService,
    TalentKeywordSearchRepository,
    TalentResumeReadApplicationService,
    EnterpriseResumeContactApplicationService,
    EnterpriseInterviewApplicationService,
    EnterpriseStandardJobCatalogApplicationService,
    EnterpriseRbacApplicationService,
    EnterpriseAccountPrismaRepository,
    EnterpriseWorkbenchApplicationService,
    EnterpriseCompanyAuthGuard,
  ],
  exports: [EnterpriseCompanyAuthGuard],
})
export class EnterpriseBffModule {}
