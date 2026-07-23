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
  const previousSeedFlag = process.env.NUNYI_LOCAL_DEV_SEED;
  let unavailableFixture: Awaited<ReturnType<typeof startEnterpriseTalentRuntimeServiceUnavailableFixture>> | undefined;

  try {
    const talentApi = await import('../talent-job-search-api');
    const transport = await import('../../../enterprise-session/enterprise-api-transport');
    const { EnterpriseApiError } = await import('../../../enterprise-session/enterprise-api-error');

    const login = await requestJson('/api/v1/enterprise/auth/login/password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone, password }),
    });
    assert.equal(login.status, 201, `管理员登录失败: ${JSON.stringify(login.body)}`);
    const session = requireRecord(login.body, 'admin login session');
    assert.equal(typeof session.token, 'string');
    assert.equal(typeof session.companyId, 'string');
    assert.equal(typeof session.accountId, 'string');
    assert.ok(Array.isArray(session.roles) && session.roles.length > 0);
    assert.ok(Array.isArray(session.permissions));
    const adminRequestOptions = {
      baseUrl: apiBaseUrl,
      sessionContext: {
        token: String(session.token),
        companyId: String(session.companyId),
        accountId: String(session.accountId),
      },
    };

    const first = await talentApi.searchEnterpriseTalentByJob({ sort: 'match', page: 1, pageSize: 10 }, adminRequestOptions);
    assert.ok(first.jobOptions.length > 0, '真实 API 必须返回已上架职位选项');
    assert.ok(first.items.length > 0, '真实 API 必须返回至少一名可匹配候选人');
    assert.ok(first.items.every((item) => typeof item.shortlisted === 'boolean'));

    const candidate = first.items.find((item) => !item.shortlisted) ?? first.items[0];
    const write = await talentApi.addEnterpriseTalentByJobShortlist(candidate.candidateId, adminRequestOptions);
    const writeData = requireRecord(write, 'shortlist write response');
    assert.equal(requireRecord(writeData.shortlist, 'shortlist').candidateId, candidate.candidateId);
    assert.equal(typeof writeData.created, 'boolean');

    const refreshed = await talentApi.searchEnterpriseTalentByJob({ sort: 'match', page: 1, pageSize: 10 }, adminRequestOptions);
    assert.equal(
      refreshed.items.find((item) => item.candidateId === candidate.candidateId)?.shortlisted,
      true,
      'POST 后下一次列表读回必须由服务端 shortlisted 真源决定',
    );
    const secondWrite = await talentApi.addEnterpriseTalentByJobShortlist(candidate.candidateId, adminRequestOptions);
    assert.equal(requireRecord(secondWrite, 'repeated shortlist response').created, false);

    const readonlyLogin = await requestJson('/api/v1/enterprise/auth/login/password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: readonlyPhone, password: readonlyPassword }),
    });
    assert.equal(readonlyLogin.status, 201, `只读 seed 账号登录失败: ${JSON.stringify(readonlyLogin.body)}`);
    const readonlySession = requireRecord(readonlyLogin.body, 'readonly login session');
    assert.equal(typeof readonlySession.token, 'string');
    assert.deepEqual(readonlySession.roles, ['enterprise_talent_runtime_readonly']);
    assert.deepEqual(readonlySession.permissions, [EnterprisePermissionCode.DashboardView]);
    const readonlyHeaders = { authorization: `Bearer ${String(readonlySession.token)}` };
    const readonlyList = await requestJson('/api/v1/enterprise/candidates/by-job?sort=match&page=1&pageSize=10', { headers: readonlyHeaders });
    assert.equal(readonlyList.status, 403, `只读账号 GET 必须真实返回 403: ${JSON.stringify(readonlyList.body)}`);
    const readonlyWrite = await requestJson(`/api/v1/enterprise/candidates/by-job/${candidate.candidateId}/shortlist`, {
      method: 'POST',
      headers: readonlyHeaders,
    });
    assert.equal(readonlyWrite.status, 403, `只读账号 POST 必须真实返回 403: ${JSON.stringify(readonlyWrite.body)}`);

    await assert.rejects(
      transport.requestEnterpriseApiData('/enterprise/candidates/by-job?sort=match&page=1&pageSize=10', {
        method: 'GET',
        baseUrl: apiBaseUrl,
        fallbackMessage: '人才列表暂不可用',
      }),
      (error: unknown) => error instanceof EnterpriseApiError && error.status === 401,
    );

    process.env.NUNYI_LOCAL_DEV_SEED = '1';
    unavailableFixture = await startEnterpriseTalentRuntimeServiceUnavailableFixture();
    await assert.rejects(
      transport.requestEnterpriseApiData('/enterprise/candidates/by-job?sort=match&page=1&pageSize=10', {
        method: 'GET',
        baseUrl: unavailableFixture.baseUrl,
        fallbackMessage: '人才列表暂不可用',
      }),
      (error: unknown) => error instanceof EnterpriseApiError && error.kind === 'unavailable' && error.status === 503,
    );
  } finally {
    if (unavailableFixture) await unavailableFixture.close();
    if (previousSeedFlag === undefined) delete process.env.NUNYI_LOCAL_DEV_SEED;
    else process.env.NUNYI_LOCAL_DEV_SEED = previousSeedFlag;
  }
}

void main().then(() => console.log('enterprise talent job search runtime matrix passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
