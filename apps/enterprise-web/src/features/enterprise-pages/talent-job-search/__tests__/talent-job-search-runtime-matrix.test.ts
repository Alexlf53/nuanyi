import assert from 'node:assert/strict';
import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { startEnterpriseTalentRuntimeServiceUnavailableFixture } from '../../../../../../api/test/helpers/enterprise-talent-runtime-error-fixtures';

type JsonResponse = { status: number; body: unknown };

const apiBaseUrl = (process.env.ENTERPRISE_RUNTIME_MATRIX_API_BASE_URL ?? 'http://127.0.0.1:3001').replace(/\/$/, '');
const phone = process.env.ENTERPRISE_RUNTIME_MATRIX_PHONE ?? '13812345678';
const password = process.env.ENTERPRISE_RUNTIME_MATRIX_PASSWORD ?? '123456';
const readonlyPhone = process.env.ENTERPRISE_RUNTIME_MATRIX_READONLY_PHONE ?? '13812345679';
const readonlyPassword = process.env.ENTERPRISE_RUNTIME_MATRIX_READONLY_PASSWORD ?? '123456';

async function requestJson(path: string, init?: RequestInit): Promise<JsonResponse> {
  const response = await fetch(`${apiBaseUrl}${path}`, init);
  const text = await response.text();
  let body: unknown;
  try {
    body = text ? JSON.parse(text) : undefined;
  } catch {
    body = text;
  }
  return { status: response.status, body };
}

function requireRecord(value: unknown, label: string): Record<string, unknown> {
  assert.equal(typeof value, 'object', `${label} must be an object`);
  assert.ok(value, `${label} must be present`);
  return value as Record<string, unknown>;
}

async function main() {
  const previousBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  const originalFetch = globalThis.fetch;
  const documentDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const calls: Array<{ url: string; method: string }> = [];
  let unavailableFixture: Awaited<ReturnType<typeof startEnterpriseTalentRuntimeServiceUnavailableFixture>> | undefined;
  const previousSeedFlag = process.env.NUNYI_LOCAL_DEV_SEED;

  try {
    process.env.NEXT_PUBLIC_API_BASE_URL = apiBaseUrl;
    let cookie = '';
    Object.defineProperty(globalThis, 'document', {
      configurable: true,
      value: { get cookie() { return cookie; }, set cookie(value: string) { cookie = value; } },
    });
    Object.defineProperty(globalThis, 'window', { configurable: true, value: { location: { assign: () => undefined } } });

    // 登录 client 使用相对 /api/v1 URL；仅在测试边界把它转发到临时 API。
    globalThis.fetch = async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const resolvedUrl = url.startsWith('/api/v1/') ? `${apiBaseUrl}${url}` : url;
      calls.push({ url: resolvedUrl, method: init?.method ?? 'GET' });
      return originalFetch(resolvedUrl, init);
    };

    const authClient = await import('../../../enterprise-session/enterprise-auth-client');
    const talentApi = await import('../talent-job-search-api');
    const transport = await import('../../../enterprise-session/enterprise-api-transport');
    const { EnterpriseApiError } = await import('../../../enterprise-session/enterprise-api-error');

    const session = await authClient.loginEnterpriseByPassword({ phone, password });
    assert.equal(typeof session.token, 'string');
    assert.ok(session.token);
    assert.equal(typeof session.companyId, 'string');
    assert.ok(session.companyId);
    assert.equal(typeof session.accountId, 'string');
    assert.ok(session.accountId);
    assert.ok(session.roles.length > 0);
    assert.ok(Array.isArray(session.permissions));
    cookie = `nuanyi_enterprise_session=${encodeURIComponent(JSON.stringify(session))}`;

    const first = await talentApi.searchEnterpriseTalentByJob({ sort: 'match', page: 1, pageSize: 10 });
    assert.ok(first.jobOptions.length > 0, '真实 API 必须返回已上架职位选项');
    assert.ok(first.items.length > 0, '真实 API 必须返回至少一名可匹配候选人');
    assert.ok(first.items.every((item) => typeof item.shortlisted === 'boolean'));
    const listCalls = calls.filter((call) => call.url.includes('/enterprise/candidates/by-job?'));
    assert.equal(listCalls.length, 1, '按职位列表必须是单次服务端请求');

    const candidate = first.items.find((item) => !item.shortlisted) ?? first.items[0];
    const write = await talentApi.addEnterpriseTalentByJobShortlist(candidate.candidateId);
    const writeData = requireRecord(write, 'shortlist write response');
    assert.equal(requireRecord(writeData.shortlist, 'shortlist').candidateId, candidate.candidateId);
    assert.equal(typeof writeData.created, 'boolean');

    const refreshed = await talentApi.searchEnterpriseTalentByJob({ sort: 'match', page: 1, pageSize: 10 });
    const refreshedCandidate = refreshed.items.find((item) => item.candidateId === candidate.candidateId);
    assert.equal(refreshedCandidate?.shortlisted, true, 'POST 后下一次列表读回必须由服务端 shortlisted 真源决定');

    const secondWrite = await talentApi.addEnterpriseTalentByJobShortlist(candidate.candidateId);
    assert.equal(requireRecord(secondWrite, 'repeated shortlist response').created, false);

    const readonlyLogin = await requestJson('/api/v1/enterprise/auth/login/password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: readonlyPhone, password: readonlyPassword }),
    });
    assert.equal(readonlyLogin.status, 201, `只读账号登录失败: ${JSON.stringify(readonlyLogin.body)}`);
    const readonlySession = requireRecord(readonlyLogin.body, 'readonly login session');
    assert.equal(typeof readonlySession.token, 'string');
    assert.equal(typeof readonlySession.companyId, 'string');
    assert.equal(typeof readonlySession.accountId, 'string');
    assert.deepEqual(readonlySession.roles, ['enterprise_talent_runtime_readonly']);
    assert.deepEqual(readonlySession.permissions, [EnterprisePermissionCode.DashboardView]);
    const readonlyList = await requestJson('/api/v1/enterprise/candidates/by-job?sort=match&page=1&pageSize=10', {
      headers: { authorization: `Bearer ${String(readonlySession.token)}` },
    });
    assert.equal(readonlyList.status, 403, `只读账号必须被真实 API 拒绝: ${JSON.stringify(readonlyList.body)}`);

    const unauthenticatedFetch = globalThis.fetch;
    globalThis.fetch = originalFetch;
    cookie = '';
    await assert.rejects(
      transport.requestEnterpriseApiData('/enterprise/candidates/by-job?sort=match&page=1&pageSize=10', { method: 'GET', fallbackMessage: '人才列表暂不可用' }),
      (error: unknown) => error instanceof EnterpriseApiError && error.status === 401,
    );
    globalThis.fetch = unauthenticatedFetch;

    process.env.NUNYI_LOCAL_DEV_SEED = '1';
    unavailableFixture = await startEnterpriseTalentRuntimeServiceUnavailableFixture();
    const transportFetch = globalThis.fetch;
    globalThis.fetch = async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url.startsWith(apiBaseUrl)) {
        return originalFetch(unavailableFixture!.baseUrl, init);
      }
      return transportFetch(input, init);
    };
    await assert.rejects(
      transport.requestEnterpriseApiData('/enterprise/candidates/by-job?sort=match&page=1&pageSize=10', { method: 'GET', fallbackMessage: '人才列表暂不可用' }),
      (error: unknown) => error instanceof EnterpriseApiError && error.kind === 'unavailable' && error.status === 503,
    );
    globalThis.fetch = transportFetch;
  } finally {
    if (unavailableFixture) await unavailableFixture.close();
    globalThis.fetch = originalFetch;
    if (documentDescriptor) Object.defineProperty(globalThis, 'document', documentDescriptor);
    else Reflect.deleteProperty(globalThis, 'document');
    if (windowDescriptor) Object.defineProperty(globalThis, 'window', windowDescriptor);
    else Reflect.deleteProperty(globalThis, 'window');
    if (previousBaseUrl === undefined) delete process.env.NEXT_PUBLIC_API_BASE_URL;
    else process.env.NEXT_PUBLIC_API_BASE_URL = previousBaseUrl;
    if (previousSeedFlag === undefined) delete process.env.NUNYI_LOCAL_DEV_SEED;
    else process.env.NUNYI_LOCAL_DEV_SEED = previousSeedFlag;
  }
}

void main().then(() => console.log('enterprise talent job search runtime matrix passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
