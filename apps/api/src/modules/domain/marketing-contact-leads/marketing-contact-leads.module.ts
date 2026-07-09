import { Module } from '@nestjs/common';
import { PrismaService } from '../../foundation/database/prisma.service';
import { MARKETING_CONTACT_LEAD_REPOSITORY } from './marketing-contact-lead.contracts';
import { MarketingContactLeadDomainService } from './marketing-contact-lead.domain-service';
import {
  createMarketingContactLeadPrismaRepositoryFromUnknown,
  MARKETING_CONTACT_LEAD_PRISMA_REPOSITORY,
} from './marketing-contact-lead.prisma-repository';

@Module({
  providers: [
    {
      provide: MARKETING_CONTACT_LEAD_PRISMA_REPOSITORY,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) => createMarketingContactLeadPrismaRepositoryFromUnknown(prisma),
    },
    {
      provide: MARKETING_CONTACT_LEAD_REPOSITORY,
      inject: [MARKETING_CONTACT_LEAD_PRISMA_REPOSITORY],
      useFactory: (repository: ReturnType<typeof createMarketingContactLeadPrismaRepositoryFromUnknown>) => {
        if (!repository) throw new Error('Marketing contact lead Prisma repository is required');
        return repository;
      },
    },
    {
      provide: MarketingContactLeadDomainService,
      inject: [MARKETING_CONTACT_LEAD_REPOSITORY],
      useFactory: (repository: ReturnType<typeof createMarketingContactLeadPrismaRepositoryFromUnknown>) =>
        new MarketingContactLeadDomainService(repository!),
    },
  ],
  exports: [MarketingContactLeadDomainService],
})
export class MarketingContactLeadsDomainModule {}
