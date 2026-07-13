import assert from 'node:assert/strict';

import {
  createEnterpriseApiError,
  resolveEnterpriseApiError,
} from '../../src/features/enterprise-session/enterprise-api-error';

async function runEnterpriseRbac403Consumption() {
  const expiredSession = await resolveEnterpriseApiError(
    new Response(JSON.stringify({
      success: false,
      error: { code: 'AUTH_ENTERPRISE_SESSION_REQUIRED', message: '企业登录状态必填' },
    }), { status: 401 }),
    '请求暂不可用。',
  );
  assert.equal(expiredSession.kind, 'login');
  assert.equal(expiredSession.message, '登录状态已失效，请重新登录后继续操作。');

  const deniedScope = await resolveEnterpriseApiError(
    new Response(JSON.stringify({
      success: false,
      error: { code: 'AUTH_COMPANY_SCOPE_MISMATCH', message: '只能操作当前企业数据' },
    }), { status: 403 }),
    '请求暂不可用。',
  );
  assert.equal(deniedScope.kind, 'permission');
  assert.equal(deniedScope.message, '当前账号暂无此操作权限，请返回工作台或联系管理员。');

  const deniedByCode = createEnterpriseApiError({
    code: 'AUTH_COMPANY_SCOPE_MISMATCH',
    fallbackMessage: '请求暂不可用。',
  });
  assert.equal(deniedByCode.kind, 'permission');
}

void runEnterpriseRbac403Consumption().then(() => {
  console.log('enterprise rbac 401/403 runtime consumption passed');
});
