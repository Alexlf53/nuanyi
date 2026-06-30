import { Module } from '@nestjs/common';
import { JobPostingDomainService } from './job-posting.domain-service';
import { JobPostingRepository } from './job-posting.repository';

@Module({
  providers: [JobPostingDomainService, JobPostingRepository],
  exports: [JobPostingDomainService],
})
export class JobsDomainModule {}
