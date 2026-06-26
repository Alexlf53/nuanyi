import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CompanyAuthStatus, getCompanyAuthStatusMeta } from '@nuanyi/shared-kernel';

import { formatCompanyAuthStatusText } from '../enterprise-shell';

describe('enterprise shell company auth status', () => {
  it('formats status text from shared metadata instead of a page literal', () => {
    const meta = getCompanyAuthStatusMeta(CompanyAuthStatus.Approved);

    assert.equal(formatCompanyAuthStatusText(CompanyAuthStatus.Approved), `入驻状态：${meta.label}`);
  });
});
