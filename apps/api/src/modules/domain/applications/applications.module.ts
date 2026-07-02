import { Module } from '@nestjs/common';
import { PrismaService } from '../../foundation/database/prisma.service';
import { ResumeLeadDomainService } from './resume-lead.domain-service';
import {
  createResumeLeadReadRepositoryProviderFromUnknown,
  RESUME_LEAD_PRISMA_READ_REPOSITORY,
} from './resume-lead.prisma-read-repository';
import { ResumeLeadRepository } from './resume-lead.repository';

@Module({
  providers: [
    ResumeLeadRepository,
    ResumeLeadDomainService,
    {
      provide: RESUME_LEAD_PRISMA_READ_REPOSITORY,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) =>
        createResumeLeadReadRepositoryProviderFromUnknown(process.env.DATABASE_URL ? prisma : undefined),
    },
  ],
  exports: [ResumeLeadDomainService, RESUME_LEAD_PRISMA_READ_REPOSITORY],
})
export class ApplicationsDomainModule {}
