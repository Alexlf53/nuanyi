import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CompanyAuthStatus, getCompanyAuthStatusMeta } from '@nuanyi/shared-kernel';

import { formatCompanyAuthStatusText, resolveEnterpriseMenuOpenKeys } from '../enterprise-shell';

describe('enterprise shell company auth status', () => {
  it('formats status text from shared metadata instead of a page literal', () => {
    const meta = getCompanyAuthStatusMeta(CompanyAuthStatus.Approved);

    assert.equal(formatCompanyAuthStatusText(CompanyAuthStatus.Approved), `入驻状态：${meta.label}`);
  });
});

describe('enterprise shell sidebar expansion', () => {
  it('keeps the job menu when expanding it from the company menu', () => {
    assert.deepEqual(
      resolveEnterpriseMenuOpenKeys(['/company-management'], ['/company-management', '/job-management']),
      ['/job-management'],
    );
  });

  it('keeps the company menu when expanding it from the job menu', () => {
    assert.deepEqual(
      resolveEnterpriseMenuOpenKeys(['/job-management'], ['/company-management', '/job-management']),
      ['/company-management'],
    );
  });

  it('allows the expanded menu to collapse', () => {
    assert.deepEqual(resolveEnterpriseMenuOpenKeys(['/company-management'], []), []);
  });
});
