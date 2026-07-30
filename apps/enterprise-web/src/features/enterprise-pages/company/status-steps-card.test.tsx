import assert from 'node:assert/strict';
import test from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';

import { CompanyAuthStatus } from '@nuanyi/shared-kernel';

import { CompanyOnboardingSteps } from './status-steps-card';

for (const [mode, status] of [
  ['not_submitted', CompanyAuthStatus.Submitted],
  ['reviewing', CompanyAuthStatus.PlatformPending],
  ['approved', CompanyAuthStatus.Approved],
  ['rejected', CompanyAuthStatus.Rejected],
] as const) {
  test(`公司认证${mode}状态的步骤条不展示状态 Tag`, () => {
    const markup = renderToStaticMarkup(
      <CompanyOnboardingSteps
        auditFlags={{ enablePlatformAudit: true, enableThirdPartyVerification: false }}
        canEdit={false}
        licenseUploaded
        mode={mode}
        review={{ status }}
        onApprovedEdit={() => {}}
      />,
    );

    assert.doesNotMatch(markup, /enterprise-auth-status-ribbon/);
  });
}
