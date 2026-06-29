import { Module } from '@nestjs/common';

import { AdminCompanyOnboardingApplicationService } from '../admin/company-onboarding/company-onboarding.application-service';
import { AdminCompanyOnboardingController } from '../admin/company-onboarding/company-onboarding.controller';
import { CompanyOnboardingDomainModule } from '../../domain/company-onboarding/company-onboarding.module';
import { AuthModule } from '../../foundation/auth/auth.module';

@Module({
  imports: [AuthModule, CompanyOnboardingDomainModule],
  controllers: [AdminCompanyOnboardingController],
  providers: [AdminCompanyOnboardingApplicationService]
})
export class AdminBffModule {}
