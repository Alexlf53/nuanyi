import { Module } from '@nestjs/common';
import { PrismaService } from '../../foundation/database/prisma.service';
import { ResumeLeadDomainService } from './resume-lead.domain-service';
import {
  createResumeLeadPersistenceDiagnostic,
  createResumeLeadReadRepositoryProviderForMode,
  createResumeLeadWriteRepositoryProviderForMode,
  RESUME_LEAD_PERSISTENCE_DIAGNOSTIC,
  ResumeLeadPersistenceDiagnostic,
} from './resume-lead.persistence';
import {
  RESUME_LEAD_PRISMA_READ_REPOSITORY,
  ResumeLeadPrismaReadRepositoryPort,
} from './resume-lead.prisma-read-repository';
import {
  RESUME_LEAD_PRISMA_WRITE_REPOSITORY,
  ResumeLeadPrismaWriteRepositoryPort,
} from './resume-lead.prisma-write-repository';
import { ResumeLeadRepository } from './resume-lead.repository';

@Module({
  providers: [
    ResumeLeadRepository,
    {
      provide: RESUME_LEAD_PRISMA_READ_REPOSITORY,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) => createResumeLeadReadRepositoryProviderForMode(prisma),
    },
    {
      provide: RESUME_LEAD_PRISMA_WRITE_REPOSITORY,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) => createResumeLeadWriteRepositoryProviderForMode(prisma),
    },
    {
      provide: RESUME_LEAD_PERSISTENCE_DIAGNOSTIC,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService): ResumeLeadPersistenceDiagnostic =>
        createResumeLeadPersistenceDiagnostic({
          readPrisma: prisma,
          writePrisma: prisma,
        }),
    },
    {
      provide: ResumeLeadDomainService,
      inject: [ResumeLeadRepository, RESUME_LEAD_PRISMA_READ_REPOSITORY, RESUME_LEAD_PRISMA_WRITE_REPOSITORY],
      useFactory: (
        repository: ResumeLeadRepository,
        readRepository: ResumeLeadPrismaReadRepositoryPort | null,
        writeRepository: ResumeLeadPrismaWriteRepositoryPort | null,
      ) => new ResumeLeadDomainService(repository, readRepository, writeRepository),
    },
  ],
  exports: [
    ResumeLeadDomainService,
    RESUME_LEAD_PRISMA_READ_REPOSITORY,
    RESUME_LEAD_PRISMA_WRITE_REPOSITORY,
    RESUME_LEAD_PERSISTENCE_DIAGNOSTIC,
  ],
})
export class ApplicationsDomainModule {}
