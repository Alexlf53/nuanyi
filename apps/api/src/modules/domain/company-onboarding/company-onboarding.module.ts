import { Module } from '@nestjs/common';
import { PrismaService } from '../../foundation/database/prisma.service';
import { CompanyOnboardingDomainService } from './company-onboarding.domain-service';
import { createCompanyOnboardingRepositoryProviderForMode } from './company-onboarding.persistence';
import { COMPANY_ONBOARDING_PRISMA_REPOSITORY } from './company-onboarding.prisma-repository';
import { CompanyOnboardingRepository } from './company-onboarding.repository';

@Module({
  providers: [
    CompanyOnboardingRepository,
    {
      provide: COMPANY_ONBOARDING_PRISMA_REPOSITORY,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) => {
        const decision = createCompanyOnboardingRepositoryProviderForMode(prisma);
        return decision.provider === 'prisma' ? decision.repository : null;
      },
    },
    {
      provide: CompanyOnboardingRepository,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) => createCompanyOnboardingRepositoryProviderForMode(prisma).repository,
    },
    CompanyOnboardingDomainService,
  ],
  exports: [CompanyOnboardingDomainService, COMPANY_ONBOARDING_PRISMA_REPOSITORY]
})
export class CompanyOnboardingDomainModule {}
