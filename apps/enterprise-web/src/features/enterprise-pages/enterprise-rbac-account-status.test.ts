import assert from 'node:assert/strict';
import test from 'node:test';
import type { EnterpriseAccountDto } from '@nuanyi/shared-kernel';

import { getEnterpriseAccountEditInitialValues } from './accounts-management-board';
import { toEnterpriseAccountRecord } from './enterprise-rbac-client';

test('账号编辑初始状态直接使用列表返回的稳定状态码', () => {
  const account: EnterpriseAccountDto = {
    accountId: 'account-1',
    name: '张三',
    phone: '13800138000',
    roles: [],
    roleName: '',
    scopeLabel: '',
    status: 'active',
    statusLabel: '停用',
    lastActiveAtLabel: '刚刚',
  };

  const record = toEnterpriseAccountRecord(account);

  assert.equal(record.status, 'active');
  assert.equal(record.statusLabel, '停用');
  assert.equal(getEnterpriseAccountEditInitialValues(record).status, 'active');
});
