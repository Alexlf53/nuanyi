import { Module } from '@nestjs/common';
import { PrismaService } from '../../foundation/database/prisma.service';
import { JOB_POSTING_REPOSITORY } from './job-posting.contracts';
import { JobPostingDomainService } from './job-posting.domain-service';
import {
  createJobPostingPersistenceDiagnostic,
  createJobPostingPersistenceDecision,
  createJobPostingPrismaRepositoryProviderForMode,
  JOB_POSTING_PERSISTENCE_DIAGNOSTIC,
} from './job-posting.persistence';
import { JOB_POSTING_PRISMA_REPOSITORY } from './job-posting.prisma-repository';

@Module({
  providers: [
    JobPostingDomainService,
    {
      provide: JOB_POSTING_REPOSITORY,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) => createJobPostingPersistenceDecision(prisma).runtimeRepository,
    },
    {
      provide: JOB_POSTING_PRISMA_REPOSITORY,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) => createJobPostingPrismaRepositoryProviderForMode(prisma),
    },
    {
      provide: JOB_POSTING_PERSISTENCE_DIAGNOSTIC,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) => createJobPostingPersistenceDiagnostic({ prisma }),
    },
  ],
  exports: [JobPostingDomainService, JOB_POSTING_PRISMA_REPOSITORY, JOB_POSTING_PERSISTENCE_DIAGNOSTIC],
})
export class JobsDomainModule {}
