import { Module } from '@nestjs/common';
import { PrismaService } from '../../foundation/database/prisma.service';
import { MARKETING_CONTACT_LEAD_REPOSITORY } from './marketing-contact-lead.contracts';
import { MarketingContactLeadDomainService } from './marketing-contact-lead.domain-service';
import { MarketingContactLeadRegistrationDomainService } from './marketing-contact-lead-registration.domain-service';
import { MarketingContactLeadRegistrationPrismaRepository } from './marketing-contact-lead-registration.prisma-repository';
import { createMarketingContactLeadRepositoryProviderForMode } from './marketing-contact-lead.persistence';
import {
  MARKETING_CONTACT_LEAD_PRISMA_REPOSITORY,
} from './marketing-contact-lead.prisma-repository';
import { MarketingContactLeadRepository } from './marketing-contact-lead.repository';

@Module({
  providers: [
    MarketingContactLeadRepository,
    {
      provide: MARKETING_CONTACT_LEAD_PRISMA_REPOSITORY,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) => {
        const decision = createMarketingContactLeadRepositoryProviderForMode(prisma);
        return decision.provider === 'prisma' ? decision.repository : null;
      },
    },
    {
      provide: MARKETING_CONTACT_LEAD_REPOSITORY,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) => createMarketingContactLeadRepositoryProviderForMode(prisma).repository,
    },
    {
      provide: MarketingContactLeadDomainService,
      inject: [MARKETING_CONTACT_LEAD_REPOSITORY],
      useFactory: (repository) => new MarketingContactLeadDomainService(repository),
    },
    MarketingContactLeadRegistrationPrismaRepository,
    {
      provide: MarketingContactLeadRegistrationDomainService,
      inject: [MarketingContactLeadDomainService, MarketingContactLeadRegistrationPrismaRepository],
      useFactory: (
        leadService: MarketingContactLeadDomainService,
        repository: MarketingContactLeadRegistrationPrismaRepository,
      ) => new MarketingContactLeadRegistrationDomainService(leadService, repository),
    },
  ],
  exports: [MarketingContactLeadDomainService, MarketingContactLeadRegistrationDomainService],
})
export class MarketingContactLeadsDomainModule {}
