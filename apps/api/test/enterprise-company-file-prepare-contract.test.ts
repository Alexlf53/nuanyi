import assert from 'node:assert/strict';
import { EnterpriseCompanyOnboardingApplicationService } from '../src/modules/apps/enterprise/company-onboarding/company-onboarding.application-service';
import { CompanyOnboardingDomainService } from '../src/modules/domain/company-onboarding/company-onboarding.domain-service';
import { CompanyOnboardingRepository } from '../src/modules/domain/company-onboarding/company-onboarding.repository';
import { EnterpriseSessionService } from '../src/modules/foundation/auth/enterprise-session.service';
import { createRequestContext } from '../src/modules/foundation/auth/request-context';
import { HeaderSessionAdapter } from '../src/modules/foundation/auth/session-adapter';
import { AppConfigService } from '../src/modules/foundation/config/config.service';
import { MaterialAccessPolicyService } from '../src/modules/foundation/files/material-access.policy';
import { MaterialAccessService } from '../src/modules/foundation/files/material-access.service';
import { createSafeMaterialUrlProvider } from '../src/modules/foundation/files/material-safe-url.provider';

function createService() {
  return new EnterpriseCompanyOnboardingApplicationService(
    new CompanyOnboardingDomainService(new CompanyOnboardingRepository()),
    new EnterpriseSessionService(new HeaderSessionAdapter()),
    new AppConfigService(),
    new MaterialAccessService(new MaterialAccessPolicyService(), createSafeMaterialUrlProvider()),
  );
}

function runEnterpriseCompanyFilePrepareContract() {
  const service = createService();
  const requestContext = createRequestContext({
    source: 'enterprise',
    actor: {
      actorId: 'account-1',
      actorType: 'enterprise_account',
      accountId: 'account-1',
      companyId: 'company-prepare-1',
    },
  });

  const logo = service.prepareLogoUpload(
    requestContext,
    { fileName: 'logo.png', mimeType: 'image/png', fileSize: 1024 },
  );
  assert.equal(logo.mode, 'dev');
  assert.equal(logo.fileId.startsWith('file-company-prepare-1-'), true);
  assert.equal(logo.fileName, 'logo.png');
  assert.equal(logo.fileUrl, '/materials/dev/company-prepare-1/logo.png');
  assert.match(logo.uploadToken, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  assert.equal(logo.uploadToken.includes('company-prepare-1'), false);
  assert.equal(logo.headers['x-upload-token'], logo.uploadToken);
  assert.equal(logo.uploadUrl.includes('/api/v1/materials/uploads/dev/company-prepare-1/logo.png'), true);

  const license = service.prepareLicenseUpload(
    requestContext,
    { fileName: 'license.pdf', mimeType: 'application/pdf', fileSize: 2048 },
  );
  assert.equal(license.mode, 'dev');
  assert.equal(license.fileId.startsWith('file-company-prepare-1-'), true);
  assert.equal(license.fileName, 'license.pdf');
  assert.equal(license.fileUrl, '/materials/dev/company-prepare-1/license.pdf');
  assert.match(license.uploadToken, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  assert.equal(license.uploadToken.includes('company-prepare-1'), false);
  assert.equal(license.headers['x-upload-token'], license.uploadToken);
  assert.equal(license.uploadUrl.includes('/api/v1/materials/uploads/dev/company-prepare-1/license.pdf'), true);
}

runEnterpriseCompanyFilePrepareContract();
console.log('enterprise company file prepare contract passed');
