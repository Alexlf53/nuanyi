import assert from 'node:assert/strict';
import { EnterpriseRoleCode } from '@nuanyi/shared-kernel';
import { EnterpriseCompanyOnboardingApplicationService } from '../src/modules/apps/enterprise/company-onboarding/company-onboarding.application-service';
import { CompanyOnboardingDomainService } from '../src/modules/domain/company-onboarding/company-onboarding.domain-service';
import { CompanyOnboardingRepository } from '../src/modules/domain/company-onboarding/company-onboarding.repository';
import { EnterpriseSessionService } from '../src/modules/foundation/auth/enterprise-session.service';
import { HeaderSessionAdapter } from '../src/modules/foundation/auth/session-adapter';
import { AppConfigService } from '../src/modules/foundation/config/config.service';
import { InProcessAuditLogWriter } from '../src/modules/foundation/audit-log/audit-log-writer';
import { MaterialAccessPolicyService } from '../src/modules/foundation/files/material-access.policy';
import { MaterialAccessService } from '../src/modules/foundation/files/material-access.service';
import { createSafeMaterialUrlProvider } from '../src/modules/foundation/files/material-safe-url.provider';

function createService() {
  return new EnterpriseCompanyOnboardingApplicationService(
    new CompanyOnboardingDomainService(new CompanyOnboardingRepository()),
    new EnterpriseSessionService(new HeaderSessionAdapter()),
    new AppConfigService(),
    new MaterialAccessService(new MaterialAccessPolicyService(), createSafeMaterialUrlProvider()),
    new InProcessAuditLogWriter(),
  );
}

async function runEnterpriseCompanyProfileEmptyStateContract() {
  const session = new EnterpriseSessionService(new HeaderSessionAdapter()).resolve({
    companyId: 'company-profile-empty-state-1',
    accountId: '13800138002',
    roleCode: EnterpriseRoleCode.Admin,
  });

  assert.equal(await createService().getCompanyProfile(session.requestContext), null);
}

if (process.argv[1]?.endsWith('enterprise-company-profile-empty-state.contract.test.ts')) {
  void runEnterpriseCompanyProfileEmptyStateContract().then(() => {
    console.log('enterprise company profile empty state contract passed');
  });
}
