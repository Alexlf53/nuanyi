import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { EnterprisePermissionCode, EnterpriseRoleCode } from '@nuanyi/shared-kernel';

import { EnterpriseApiError } from '../enterprise-api-error';
import {
  __resetEnterpriseLoginRecoveryForTests,
  buildEnterpriseApiHeaders,
  requestEnterpriseApiData,
  requestEnterpriseApiDataWithError,
  requestEnterpriseApiFile,
} from '../enterprise-api-transport';
import { saveEnterpriseSession } from '../enterprise-session';
import { toReadableEnterpriseJobApiError } from '../../enterprise-pages/jobs/job-api-client';

const originalFetch = globalThis.fetch;
const documentDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'document');
const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');

function installBrowserSession() {
  let cookie = '';
  const redirects: string[] = [];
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
  saveEnterpriseSession({
    token: 'browser-enterprise-token',
    mustChangePassword: false,
    companyId: 'company-1',
    accountId: 'account-1',
    registeredCompanyName: '测试企业',
    accountName: '测试账号',
    roles: [EnterpriseRoleCode.Admin],
    permissions: [EnterprisePermissionCode.JobView],
  });
  return { redirects, readCookie: () => cookie };
}

afterEach(() => {
  __resetEnterpriseLoginRecoveryForTests();
  globalThis.fetch = originalFetch;
  if (documentDescriptor) Object.defineProperty(globalThis, 'document', documentDescriptor);
  else Reflect.deleteProperty(globalThis, 'document');
  if (windowDescriptor) Object.defineProperty(globalThis, 'window', windowDescriptor);
  else Reflect.deleteProperty(globalThis, 'window');
});

describe('enterprise API transport browser session boundary', () => {
  it('uses the persisted Bearer token when a jobs context only carries server-safe identity fields', () => {
    installBrowserSession();

    const headers = new Headers(buildEnterpriseApiHeaders(undefined, {
      companyId: 'company-1',
      accountId: 'account-1',
    }));

    assert.equal(headers.get('authorization'), 'Bearer browser-enterprise-token');
  });

  it('clears the browser session and redirects to login after a 401 response', async () => {
    const browser = installBrowserSession();
    globalThis.fetch = async () => new Response(JSON.stringify({ error: { code: 'AUTH_REQUEST_CONTEXT_REQUIRED' } }), { status: 401 });

    const requests = [1, 2].map(() => requestEnterpriseApiData('/enterprise/jobs?page=1&pageSize=10', { method: 'GET', fallbackMessage: '职位列表暂不可用' }));
    await Promise.all(requests.map((request) => assert.rejects(
      request,
      (error: unknown) => error instanceof EnterpriseApiError && error.kind === 'login' && error.status === 401,
    )));

    assert.match(browser.readCookie(), /Max-Age=0/);
    assert.deepEqual(browser.redirects, ['/login']);
  });

  it('keeps the session and route on a 403 response', async () => {
    const browser = installBrowserSession();
    globalThis.fetch = async () => new Response(JSON.stringify({ error: { code: 'ENTERPRISE_PERMISSION_FORBIDDEN' } }), { status: 403 });

    await assert.rejects(
      requestEnterpriseApiData('/enterprise/jobs?page=1&pageSize=10', { method: 'GET', fallbackMessage: '职位列表暂不可用' }),
      (error: unknown) => error instanceof EnterpriseApiError && error.kind === 'permission' && error.status === 403,
    );

    assert.doesNotMatch(browser.readCookie(), /Max-Age=0/);
    assert.deepEqual(browser.redirects, []);
  });

  it('uses the same recovery seam for protected file responses', async () => {
    const browser = installBrowserSession();
    globalThis.fetch = async () => new Response(JSON.stringify({ error: { code: 'AUTH_REQUEST_CONTEXT_REQUIRED' } }), { status: 401 });

    await assert.rejects(
      requestEnterpriseApiFile('/enterprise/files/license', { method: 'GET', fallbackMessage: '文件暂不可用' }),
      (error: unknown) => error instanceof EnterpriseApiError && error.kind === 'login' && error.status === 401,
    );

    assert.match(browser.readCookie(), /Max-Age=0/);
    assert.deepEqual(browser.redirects, ['/login']);
  });

  it('keeps adjacent JSON and file 401 responses on one recovery navigation', async () => {
    const browser = installBrowserSession();
    globalThis.fetch = async () => new Response(JSON.stringify({ error: { code: 'AUTH_REQUEST_CONTEXT_REQUIRED' } }), { status: 401 });

    await assert.rejects(
      requestEnterpriseApiData('/enterprise/jobs', { method: 'GET', fallbackMessage: '职位列表暂不可用' }),
      (error: unknown) => error instanceof EnterpriseApiError && error.kind === 'login' && error.status === 401,
    );
    await assert.rejects(
      requestEnterpriseApiFile('/enterprise/files/license', { method: 'GET', fallbackMessage: '文件暂不可用' }),
      (error: unknown) => error instanceof EnterpriseApiError && error.kind === 'login' && error.status === 401,
    );

    assert.deepEqual(browser.redirects, ['/login']);
  });

  it('keeps the session on 5xx and network failures', async () => {
    const browser = installBrowserSession();
    globalThis.fetch = async () => new Response(JSON.stringify({ error: { code: 'TEST_UNAVAILABLE' } }), { status: 503 });

    await assert.rejects(
      requestEnterpriseApiData('/enterprise/jobs', { method: 'GET', fallbackMessage: '职位列表暂不可用' }),
      (error: unknown) => error instanceof EnterpriseApiError
        && error.kind === 'unavailable'
        && error.status === 503
        && error.message === '网络繁忙，刷新重试',
    );

    assert.doesNotMatch(browser.readCookie(), /Max-Age=0/);
    assert.deepEqual(browser.redirects, []);

    globalThis.fetch = async () => { throw new Error('network unavailable'); };
    await assert.rejects(
      requestEnterpriseApiData('/enterprise/jobs', { method: 'GET', fallbackMessage: '职位列表暂不可用' }),
      (error: unknown) => error instanceof EnterpriseApiError
        && error.kind === 'unavailable'
        && error.message === '网络繁忙，刷新重试',
    );

    assert.doesNotMatch(browser.readCookie(), /Max-Age=0/);
    assert.deepEqual(browser.redirects, []);
  });

  it('uses the approved permission message for a 403 response', async () => {
    installBrowserSession();
    globalThis.fetch = async () => new Response(JSON.stringify({ error: { code: 'ENTERPRISE_PERMISSION_FORBIDDEN' } }), { status: 403 });

    await assert.rejects(
      requestEnterpriseApiData('/enterprise/jobs', { method: 'GET', fallbackMessage: '职位列表暂不可用' }),
      (error: unknown) => error instanceof EnterpriseApiError
        && error.kind === 'permission'
        && error.message === '暂无权限，请联系管理员',
    );
  });

  it('preserves a 403 classification through mapped API clients', async () => {
    installBrowserSession();
    globalThis.fetch = async () => new Response(JSON.stringify({ error: { code: 'ENTERPRISE_PERMISSION_FORBIDDEN' } }), { status: 403 });

    await assert.rejects(
      requestEnterpriseApiDataWithError('/enterprise/jobs', {
        method: 'GET',
        fallbackMessage: '职位列表暂不可用',
        mapError: () => '不应替换权限错误',
      }),
      (error: unknown) => error instanceof EnterpriseApiError
        && error.kind === 'permission'
        && error.message === '暂无权限，请联系管理员',
    );
  });
});

describe('enterprise jobs auth error copy', () => {
  it('keeps 401 and 403 semantics distinct', () => {
    assert.match(toReadableEnterpriseJobApiError('登录状态已失效，请重新登录后继续操作。'), /重新登录/);
    assert.match(toReadableEnterpriseJobApiError('当前账号暂无此操作权限，请返回工作台或联系管理员。'), /暂无此操作权限/);
  });
});
