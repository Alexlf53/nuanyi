import assert from 'node:assert/strict';
import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { startEnterpriseTalentRuntimeServiceUnavailableFixture } from '../../../../../api/test/helpers/enterprise-talent-runtime-error-fixtures';
import { EnterpriseApiError } from '../enterprise-api-error';
import { requestEnterpriseApiData } from '../enterprise-api-transport';
import {
  clearEnterpriseSession,
  getEnterpriseAuthSessionFromBrowser,
  saveEnterpriseSession,
  type EnterpriseAuthSession,
} from '../enterprise-session';

const apiBaseUrl = (process.env.ENTERPRISE_AUTH_RUNTIME_API_BASE_URL ?? 'http://127.0.0.1:3001').replace(/\/$/, '');
const phone = process.env.ENTERPRISE_RUNTIME_MATRIX_PHONE ?? '13812345678';
const password = process.env.ENTERPRISE_RUNTIME_MATRIX_PASSWORD ?? '123456';
const readonlyPhone = process.env.ENTERPRISE_RUNTIME_MATRIX_READONLY_PHONE ?? '13812345679';
const readonlyPassword = process.env.ENTERPRISE_RUNTIME_MATRIX_READONLY_PASSWORD ?? '123456';

async function login(phoneNumber: string, secret: string): Promise<EnterpriseAuthSession> {
  const response = await fetch(`${apiBaseUrl}/api/v1/enterprise/auth/login/password`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone: phoneNumber, password: secret }),
  });
  const body = await response.json() as unknown;
  assert.equal(response.status, 201, `企业登录失败: ${JSON.stringify(body)}`);
  return body as EnterpriseAuthSession;
}

function installBrowserEnvironment() {
  let cookie = '';
  const redirects: string[] = [];
  const documentDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: {
      get cookie() { return cookie; },
      set cookie(value: string) { cookie = value; },
    },
  });
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { location: { assign: (href: string) => redirects.push(href) } },
  });
  return {
    redirects,
    readCookie: () => cookie,
    restore() {
      if (documentDescriptor) Object.defineProperty(globalThis, 'document', documentDescriptor);
      else Reflect.deleteProperty(globalThis, 'document');
      if (windowDescriptor) Object.defineProperty(globalThis, 'window', windowDescriptor);
      else Reflect.deleteProperty(globalThis, 'window');
    },
  };
}

async function main() {
  const browser = installBrowserEnvironment();
  const previousSeedFlag = process.env.NUNYI_LOCAL_DEV_SEED;
  let unavailableFixture: Awaited<ReturnType<typeof startEnterpriseTalentRuntimeServiceUnavailableFixture>> | undefined;

  try {
    const admin = await login(phone, password);
    assert.equal(typeof admin.token, 'string');
    assert.equal(typeof admin.companyId, 'string');
    assert.equal(typeof admin.accountId, 'string');
    assert.ok(admin.roles.length > 0);
    assert.ok(admin.permissions.includes(EnterprisePermissionCode.DashboardView));

    saveEnterpriseSession(admin);
    const restored = getEnterpriseAuthSessionFromBrowser();
    assert.equal(restored.token, admin.token, '刷新后必须从持久会话恢复 Bearer token');
    assert.equal(restored.companyId, admin.companyId);
    assert.equal(restored.accountId, admin.accountId);

    await assert.rejects(
      requestEnterpriseApiData('/enterprise/workbench/summary', {
        method: 'GET',
        baseUrl: apiBaseUrl,
        sessionContext: { ...admin, token: 'invalid-enterprise-runtime-token' },
        fallbackMessage: '工作台暂不可用',
      }),
      (error: unknown) => error instanceof EnterpriseApiError && error.kind === 'login' && error.status === 401,
    );
    assert.match(browser.readCookie(), /Max-Age=0/);
    assert.deepEqual(browser.redirects, ['/login'], '401 只能导航一次');

    const readonly = await login(readonlyPhone, readonlyPassword);
    assert.ok(readonly.permissions.includes(EnterprisePermissionCode.DashboardView));
    saveEnterpriseSession(readonly);
    await assert.rejects(
      requestEnterpriseApiData('/enterprise/candidates/by-job?page=1&pageSize=10', {
        method: 'GET',
        baseUrl: apiBaseUrl,
        sessionContext: readonly,
        fallbackMessage: '工作台暂不可用',
      }),
      (error: unknown) => error instanceof EnterpriseApiError && error.kind === 'permission' && error.status === 403,
    );
    assert.doesNotMatch(browser.readCookie(), /Max-Age=0/);
    assert.deepEqual(browser.redirects, ['/login']);

    process.env.NUNYI_LOCAL_DEV_SEED = '1';
    unavailableFixture = await startEnterpriseTalentRuntimeServiceUnavailableFixture();
    await assert.rejects(
      requestEnterpriseApiData('/enterprise/workbench/summary', {
        method: 'GET',
        baseUrl: unavailableFixture.baseUrl,
        sessionContext: readonly,
        fallbackMessage: '工作台暂不可用',
      }),
      (error: unknown) => error instanceof EnterpriseApiError && error.kind === 'unavailable' && error.status === 503,
    );
    assert.doesNotMatch(browser.readCookie(), /Max-Age=0/);

    await assert.rejects(
      requestEnterpriseApiData('/enterprise/workbench/summary', {
        method: 'GET',
        baseUrl: 'http://127.0.0.1:9',
        sessionContext: readonly,
        fallbackMessage: '工作台暂不可用',
      }),
    );
    assert.doesNotMatch(browser.readCookie(), /Max-Age=0/);
  } finally {
    clearEnterpriseSession();
    if (unavailableFixture) await unavailableFixture.close();
    if (previousSeedFlag === undefined) delete process.env.NUNYI_LOCAL_DEV_SEED;
    else process.env.NUNYI_LOCAL_DEV_SEED = previousSeedFlag;
    browser.restore();
  }
}

void main().then(() => console.log('enterprise auth session runtime matrix passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
