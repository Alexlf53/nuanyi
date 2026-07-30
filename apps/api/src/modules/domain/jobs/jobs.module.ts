import { Module } from '@nestjs/common';
import { PrismaService } from '../../foundation/database/prisma.service';
import { JOB_POSTING_REPOSITORY, JobPostingRepositoryPort } from './job-posting.contracts';
import { JobPostingDomainService } from './job-posting.domain-service';
import {
  createJobPostingPersistenceDiagnostic,
  createJobPostingPersistenceDecision,
  createJobPostingPrismaRepositoryProviderForMode,
  JOB_POSTING_PERSISTENCE_DIAGNOSTIC,
} from './job-posting.persistence';
import { JOB_POSTING_PRISMA_REPOSITORY } from './job-posting.prisma-repository';
import { JobPostingPrismaRepositoryPort } from './job-posting.prisma-repository';

@Module({
  providers: [
    {
      provide: JOB_POSTING_REPOSITORY,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) => createJobPostingPersistenceDecision(resolveJobPostingPersistencePrisma(prisma)).runtimeRepository,
    },
    {
      provide: JOB_POSTING_PRISMA_REPOSITORY,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) => createJobPostingPrismaRepositoryProviderForMode(resolveJobPostingPersistencePrisma(prisma)),
    },
    {
      provide: JOB_POSTING_PERSISTENCE_DIAGNOSTIC,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) => createJobPostingPersistenceDiagnostic({ prisma: resolveJobPostingPersistencePrisma(prisma) }),
    },
    {
      provide: JobPostingDomainService,
      inject: [JOB_POSTING_REPOSITORY, JOB_POSTING_PRISMA_REPOSITORY],
      useFactory: (
        repository: JobPostingRepositoryPort,
        prismaRepository: JobPostingPrismaRepositoryPort | null,
      ) => new JobPostingDomainService(repository, prismaRepository),
    },
  ],
  exports: [JobPostingDomainService, JOB_POSTING_PRISMA_REPOSITORY, JOB_POSTING_PERSISTENCE_DIAGNOSTIC],
})
export class JobsDomainModule {}

function resolveJobPostingPersistencePrisma(prisma: PrismaService): unknown {
  if (process.env.NODE_ENV !== 'test' || process.env.NUNYI_API_TEST_JOB_POSTING_PRISMA_DELEGATE !== 'incomplete') {
    return prisma;
  }

  return new Proxy(prisma, {
    get(target, property, receiver) {
      return property === 'job' ? undefined : Reflect.get(target, property, receiver);
    },
  });
}
