import { Module } from '@nestjs/common';
import { ApplicationsDomainModule } from '../../domain/applications/applications.module';
import { JobsDomainModule } from '../../domain/jobs/jobs.module';
import { MiniappApplicationApplicationService } from '../miniapp/applications/application.application-service';
import { MiniappApplicationController } from '../miniapp/applications/application.controller';
import { MiniappJobPostingApplicationService } from '../miniapp/jobs/job-posting.application-service';
import { MiniappJobPostingController } from '../miniapp/jobs/job-posting.controller';
import { MiniappResumeApplicationService } from '../miniapp/resume/resume.application-service';
import { MiniappResumeController } from '../miniapp/resume/resume.controller';

@Module({
  imports: [JobsDomainModule, ApplicationsDomainModule],
  controllers: [MiniappJobPostingController, MiniappResumeController, MiniappApplicationController],
  providers: [MiniappJobPostingApplicationService, MiniappResumeApplicationService, MiniappApplicationApplicationService],
})
export class MiniappBffModule {}
