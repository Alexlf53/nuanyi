import { Module } from '@nestjs/common';
import { JobsDomainModule } from '../../domain/jobs/jobs.module';
import { MiniappJobPostingApplicationService } from '../miniapp/jobs/job-posting.application-service';
import { MiniappJobPostingController } from '../miniapp/jobs/job-posting.controller';

@Module({
  imports: [JobsDomainModule],
  controllers: [MiniappJobPostingController],
  providers: [MiniappJobPostingApplicationService],
})
export class MiniappBffModule {}
