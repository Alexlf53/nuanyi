import { Module } from '@nestjs/common';
import { JOB_POSTING_REPOSITORY } from './job-posting.contracts';
import { JobPostingDomainService } from './job-posting.domain-service';
import { JobPostingRepository } from './job-posting.repository';

@Module({
  providers: [
    JobPostingDomainService,
    JobPostingRepository,
    {
      provide: JOB_POSTING_REPOSITORY,
      useExisting: JobPostingRepository,
    },
  ],
  exports: [JobPostingDomainService],
})
export class JobsDomainModule {}
