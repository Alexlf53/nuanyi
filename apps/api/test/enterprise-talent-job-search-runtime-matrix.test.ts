import assert from 'node:assert/strict';

type FetchCall = { url: string; method: string };

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify({ success: true, data }), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

async function main() {
  const previousBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  const originalFetch = globalThis.fetch;
  const documentDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const calls: FetchCall[] = [];
  let shortlist = false;

  try {
    process.env.NEXT_PUBLIC_API_BASE_URL = 'http://127.0.0.1:3001';
    let cookie = '';
    Object.defineProperty(globalThis, 'document', {
      configurable: true,
      value: { get cookie() { return cookie; }, set cookie(value: string) { cookie = value; } },
    });
    Object.defineProperty(globalThis, 'window', { configurable: true, value: { location: { assign: () => undefined } } });

    const session = {
      token: 'runtime-matrix-token',
      mustChangePassword: false,
      permissions: ['enterprise.application.view', 'enterprise.talent.shortlist'],
      roles: ['enterprise_admin'],
      companyId: 'runtime-company',
      accountId: 'runtime-account',
    };
    cookie = `nuanyi_enterprise_session=${encodeURIComponent(JSON.stringify(session))}`;
    globalThis.fetch = async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const method = init?.method ?? 'GET';
      calls.push({ url, method });
      if (url === 'http://127.0.0.1:3001/api/v1/enterprise/candidates/by-job?sort=match&page=1&pageSize=10') {
        return jsonResponse({
          items: [{ candidateId: 'candidate-1', candidateName: '候选人', updatedAt: '2026-07-23T00:00:00.000Z', shortlisted: shortlist }],
          pagination: { page: 1, pageSize: 10, totalItems: 1, totalPages: 1 },
          jobOptions: [{ jobId: 'job-1', title: '客服', updatedAt: '2026-07-23T00:00:00.000Z' }],
          activeJobId: 'job-1',
          activeSort: 'match',
        });
      }
      if (url === 'http://127.0.0.1:3001/api/v1/enterprise/candidates/by-job/candidate-1/shortlist' && method === 'POST') {
        const created = !shortlist;
        shortlist = true;
        return jsonResponse({ shortlist: { candidateId: 'candidate-1', shortlistedAt: '2026-07-23T00:00:00.000Z' }, created }, 201);
      }
      if (url.endsWith('/runtime-500')) return new Response('unavailable', { status: 503 });
      if (url.endsWith('/runtime-403')) return new Response('forbidden', { status: 403 });
      return new Response(JSON.stringify({ success: false, error: { message: 'not found' } }), { status: 404 });
    };

    const talentApi = await import('../../enterprise-web/src/features/enterprise-pages/talent-job-search/talent-job-search-api');
    const transport = await import('../../enterprise-web/src/features/enterprise-session/enterprise-api-transport');
    const { EnterpriseApiError } = await import('../../enterprise-web/src/features/enterprise-session/enterprise-api-error');

    const first = await talentApi.searchEnterpriseTalentByJob({ sort: 'match', page: 1, pageSize: 10 });
    assert.equal(first.items[0]?.shortlisted, false);
    assert.equal(calls.filter((call) => call.url.includes('/enterprise/candidates/by-job?')).length, 1);
    const write = await talentApi.addEnterpriseTalentByJobShortlist('candidate-1');
    assert.equal(write.shortlist.candidateId, 'candidate-1');
    const refreshed = await talentApi.searchEnterpriseTalentByJob({ sort: 'match', page: 1, pageSize: 10 });
    assert.equal(refreshed.items[0]?.shortlisted, true);
    assert.equal(calls.filter((call) => call.url.includes('/shortlist')).length, 1);
    const repeated = await talentApi.addEnterpriseTalentByJobShortlist('candidate-1');
    assert.equal(repeated.created, false);

    await assert.rejects(
      transport.requestEnterpriseApiData('/runtime-403', { method: 'GET', fallbackMessage: '无权限' }),
      (error: unknown) => error instanceof EnterpriseApiError && error.status === 403,
    );
    await assert.rejects(
      transport.requestEnterpriseApiData('/runtime-500', { method: 'GET', fallbackMessage: '运行矩阵服务不可用' }),
      (error: unknown) => error instanceof EnterpriseApiError && error.status === 503,
    );

    globalThis.fetch = originalFetch;
    process.env.NEXT_PUBLIC_API_BASE_URL = 'http://127.0.0.1:3001';
    cookie = '';
    await assert.rejects(
      transport.requestEnterpriseApiData('/enterprise/candidates/by-job?sort=match&page=1&pageSize=10', { method: 'GET', fallbackMessage: '人才列表暂不可用' }),
      (error: unknown) => error instanceof EnterpriseApiError && error.status === 401,
    );
  } finally {
    globalThis.fetch = originalFetch;
    if (documentDescriptor) Object.defineProperty(globalThis, 'document', documentDescriptor);
    else Reflect.deleteProperty(globalThis, 'document');
    if (windowDescriptor) Object.defineProperty(globalThis, 'window', windowDescriptor);
    else Reflect.deleteProperty(globalThis, 'window');
    if (previousBaseUrl === undefined) delete process.env.NEXT_PUBLIC_API_BASE_URL;
    else process.env.NEXT_PUBLIC_API_BASE_URL = previousBaseUrl;
  }
}

void main().then(() => console.log('enterprise talent job search runtime matrix passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
