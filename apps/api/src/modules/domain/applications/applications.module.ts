import { Module } from '@nestjs/common';
import { AUDIT_LOG_WRITER, AuditLogWriterPort } from '../../foundation/audit-log/audit-log-writer';
import { AuditLogModule } from '../../foundation/audit-log/audit-log.module';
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
import { MiniappJobExpectationDomainService } from './miniapp-job-expectation.domain-service';
import { MiniappJobExpectationPrismaRepository } from './miniapp-job-expectation.prisma-repository';
import { CandidateProfilePrismaRepository } from './candidate-profile.prisma-repository';
import { MiniappJobRecommendationProfileDomainService } from './miniapp-job-recommendation-profile.domain-service';

@Module({
  imports: [AuditLogModule],
  providers: [
    ResumeLeadRepository,
    CandidateProfilePrismaRepository,
    {
      provide: MiniappJobExpectationPrismaRepository,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) => new MiniappJobExpectationPrismaRepository(prisma as never),
    },
    {
      provide: MiniappJobExpectationDomainService,
      inject: [MiniappJobExpectationPrismaRepository, PrismaService],
      useFactory: (repository: MiniappJobExpectationPrismaRepository, prisma: PrismaService) => new MiniappJobExpectationDomainService(repository, prisma),
    },
    MiniappJobRecommendationProfileDomainService,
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
      inject: [
        ResumeLeadRepository,
        RESUME_LEAD_PRISMA_READ_REPOSITORY,
        RESUME_LEAD_PRISMA_WRITE_REPOSITORY,
        CandidateProfilePrismaRepository,
        AUDIT_LOG_WRITER,
      ],
      useFactory: (
        repository: ResumeLeadRepository,
        readRepository: ResumeLeadPrismaReadRepositoryPort | null,
        writeRepository: ResumeLeadPrismaWriteRepositoryPort | null,
        candidateProfiles: CandidateProfilePrismaRepository,
        auditLogWriter: AuditLogWriterPort,
      ) => new ResumeLeadDomainService(repository, readRepository, writeRepository, candidateProfiles, auditLogWriter),
    },
  ],
  exports: [
    ResumeLeadDomainService,
    CandidateProfilePrismaRepository,
    MiniappJobExpectationDomainService,
    MiniappJobRecommendationProfileDomainService,
    RESUME_LEAD_PRISMA_READ_REPOSITORY,
    RESUME_LEAD_PRISMA_WRITE_REPOSITORY,
    RESUME_LEAD_PERSISTENCE_DIAGNOSTIC,
  ],
})
export class ApplicationsDomainModule {}
