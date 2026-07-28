import { Module } from '@nestjs/common';
import { ApplicationsDomainModule } from '../../domain/applications/applications.module';
import { MinimalAuthDomainModule } from '../../domain/auth/auth.module';
import { DisabilityCertificationDomainModule } from '../../domain/disability-certification/disability-certification.module';
import { JobsDomainModule } from '../../domain/jobs/jobs.module';
import { AuthModule } from '../../foundation/auth/auth.module';
import { MaterialAccessModule } from '../../foundation/files/material-access.module';
import { StationMessageModule } from '../../foundation/messages/station-message.module';
import { DictionariesModule } from '../../foundation/dictionaries/dictionaries.module';
import { MiniappApplicationApplicationService } from '../miniapp/applications/application.application-service';
import { MiniappApplicationController } from '../miniapp/applications/application.controller';
import { MiniappAuthController } from '../miniapp/auth/auth.controller';
import { MiniappDisabilityCertificationApplicationService } from '../miniapp/disability-certification/disability-certification.application-service';
import { MiniappDisabilityCertificationController } from '../miniapp/disability-certification/disability-certification.controller';
import { DisabilityCertificationMaterialDraftRepository } from '../miniapp/disability-certification/disability-certification-material-draft.repository';
import { MiniappInterviewApplicationService } from '../miniapp/interviews/interview.application-service';
import { MiniappInterviewController } from '../miniapp/interviews/interview.controller';
import { MiniappJobPostingApplicationService } from '../miniapp/jobs/job-posting.application-service';
import { MiniappJobPostingController } from '../miniapp/jobs/job-posting.controller';
import { MiniappJobCatalogController } from '../miniapp/jobs/job-catalog.controller';
import { EnterpriseJobCatalogApplicationService } from '../enterprise/job-catalog/job-catalog.application-service';
import { MiniappCompanyPublicDetailApplicationService } from '../miniapp/company-detail/company-public-detail.application-service';
import { MiniappCompanyPublicSummaryApplicationService } from '../miniapp/company-detail/company-public-summary.application-service';
import { MiniappCompanyPublicDetailController } from '../miniapp/company-detail/company-public-detail.controller';
import { CompanyProfileContentRepository } from '../enterprise/company-profile-content/company-profile-content.repository';
import { CompanyAlbumPrismaRepository } from '../../foundation/files/company-album.prisma-repository';
import { MiniappMessageApplicationService } from '../miniapp/messages/message.application-service';
import { MiniappMessageController } from '../miniapp/messages/message.controller';
import { MiniappOverviewApplicationService } from '../miniapp/overview/overview.application-service';
import { MiniappOverviewController } from '../miniapp/overview/overview.controller';
import { MiniappProfileController } from '../miniapp/profile/profile.controller';
import { MiniappProfileAvatarApplicationService } from '../miniapp/profile/profile-avatar.application-service';
import { MiniappResumeApplicationService } from '../miniapp/resume/resume.application-service';
import { MiniappResumeController } from '../miniapp/resume/resume.controller';
import { MiniappJobExpectationController } from '../miniapp/resume/job-expectation.controller';

@Module({
  imports: [
    AuthModule,
    MinimalAuthDomainModule,
    JobsDomainModule,
    ApplicationsDomainModule,
    DisabilityCertificationDomainModule,
    MaterialAccessModule,
    StationMessageModule,
    DictionariesModule,
  ],
  controllers: [
    MiniappJobPostingController,
    MiniappJobCatalogController,
    MiniappCompanyPublicDetailController,
    MiniappResumeController,
    MiniappJobExpectationController,
    MiniappApplicationController,
    MiniappAuthController,
    MiniappInterviewController,
    MiniappDisabilityCertificationController,
    MiniappMessageController,
    MiniappOverviewController,
    MiniappProfileController,
  ],
  providers: [
    MiniappJobPostingApplicationService,
    EnterpriseJobCatalogApplicationService,
    MiniappCompanyPublicDetailApplicationService,
    MiniappCompanyPublicSummaryApplicationService,
    CompanyProfileContentRepository,
    CompanyAlbumPrismaRepository,
    MiniappResumeApplicationService,
    MiniappApplicationApplicationService,
    MiniappInterviewApplicationService,
    MiniappDisabilityCertificationApplicationService,
    DisabilityCertificationMaterialDraftRepository,
    MiniappMessageApplicationService,
    MiniappOverviewApplicationService,
    MiniappProfileAvatarApplicationService,
  ],
})
export class MiniappBffModule {}
