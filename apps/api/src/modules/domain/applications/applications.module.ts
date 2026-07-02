import { Module } from '@nestjs/common';
import { PrismaService } from '../../foundation/database/prisma.service';
import { ResumeLeadDomainService } from './resume-lead.domain-service';
import {
  createResumeLeadReadRepositoryProviderFromUnknown,
  RESUME_LEAD_PRISMA_READ_REPOSITORY,
  ResumeLeadPrismaReadRepositoryPort,
} from './resume-lead.prisma-read-repository';
import {
  createResumeLeadWriteRepositoryProviderFromUnknown,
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
      useFactory: (prisma: PrismaService) =>
        createResumeLeadReadRepositoryProviderFromUnknown(process.env.DATABASE_URL ? prisma : undefined),
    },
    {
      provide: RESUME_LEAD_PRISMA_WRITE_REPOSITORY,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) =>
        createResumeLeadWriteRepositoryProviderFromUnknown(process.env.DATABASE_URL ? prisma : undefined),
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
  exports: [ResumeLeadDomainService, RESUME_LEAD_PRISMA_READ_REPOSITORY, RESUME_LEAD_PRISMA_WRITE_REPOSITORY],
})
export class ApplicationsDomainModule {}
