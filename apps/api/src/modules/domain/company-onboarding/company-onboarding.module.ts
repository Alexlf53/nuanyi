import { Module } from '@nestjs/common';
import { CompanyOnboardingDomainService } from './company-onboarding.domain-service';
import { CompanyOnboardingRepository } from './company-onboarding.repository';

@Module({
  providers: [CompanyOnboardingDomainService, CompanyOnboardingRepository],
  exports: [CompanyOnboardingDomainService]
})
export class CompanyOnboardingDomainModule {}
