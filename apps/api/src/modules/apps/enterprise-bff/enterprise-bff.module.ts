import { Module } from '@nestjs/common';

import { EnterpriseCompanyOnboardingApplicationService } from '../enterprise/company-onboarding/company-onboarding.application-service';
import { EnterpriseCompanyOnboardingController } from '../enterprise/company-onboarding/company-onboarding.controller';
import { CompanyOnboardingDomainModule } from '../../domain/company-onboarding/company-onboarding.module';
import { AuthModule } from '../../foundation/auth/auth.module';

@Module({
  imports: [AuthModule, CompanyOnboardingDomainModule],
  controllers: [EnterpriseCompanyOnboardingController],
  providers: [EnterpriseCompanyOnboardingApplicationService]
})
export class EnterpriseBffModule {}
