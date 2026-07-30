import assert from 'node:assert/strict';
import test from 'node:test';
import { EnterprisePermissionCode, EnterpriseRoleCode } from '@nuanyi/shared-kernel';

import { getEnterpriseAuthSession } from './enterprise-session';

const validSession = {
  token: 'enterprise-token',
  surface: 'enterprise',
  accountId: 'account-1',
  companyId: 'company-1',
  mustChangePassword: false,
  roles: [EnterpriseRoleCode.Admin],
  permissions: [EnterprisePermissionCode.JobCreate],
};

test('恢复持久化的顶层企业 Session', () => {
  assert.deepEqual(getEnterpriseAuthSession(JSON.stringify(validSession)), validSession);
});

test('恢复服务端读取的 URL 编码企业 Cookie', () => {
  assert.deepEqual(getEnterpriseAuthSession(encodeURIComponent(JSON.stringify(validSession))), validSession);
});

test('保留 API 签发的新增权限码', () => {
  const session = {
    ...validSession,
    permissions: [...validSession.permissions, 'enterprise.talent.shortlist'],
  };

  assert.deepEqual(getEnterpriseAuthSession(JSON.stringify(session)), session);
});

test('拒绝损坏或过期的持久化企业 Session', () => {
  for (const value of [
    '{',
    JSON.stringify({ ...validSession, surface: 'admin' }),
    JSON.stringify({ ...validSession, roles: [] }),
  ]) {
    assert.throws(() => getEnterpriseAuthSession(value), /企业登录状态无效，请重新登录/);
  }
});
