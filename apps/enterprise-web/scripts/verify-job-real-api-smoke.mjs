import assert from 'node:assert/strict';

const apiBase = process.env.ENTERPRISE_JOB_REAL_API_BASE ?? 'http://127.0.0.1:3001/api/v1';
const acceptanceUrl = process.env.ENTERPRISE_JOB_ACCEPTANCE_URL ?? 'http://127.0.0.1:3002/jobs';

const runId = `${Date.now()}`;
const smokeTitle = `企业端职位 API 自检 ${runId}`;
const smokeCompanyId = `enterprise-job-smoke-company-${runId}`;
const smokeAccountId = `enterprise-job-smoke-account-${runId}`;
const smokeReviewerId = `enterprise-job-smoke-reviewer-${runId}`;
const smokeCompanyName = '企业端 API 自检企业';

const companyHeaders = {
  'content-type': 'application/json',
  'x-enterprise-session-company-id': smokeCompanyId,
  'x-enterprise-session-account-id': smokeAccountId,
  'x-enterprise-session-company-name': encodeURIComponent(smokeCompanyName),
  'x-enterprise-session-company-auth-status': 'approved',
};

const enterpriseActionHeaders = {
  'x-enterprise-session-company-id': smokeCompanyId,
  'x-enterprise-session-account-id': smokeAccountId,
};

async function requestJson(path, init = {}) {
  const response = await fetch(`${apiBase}${path}`, {
    ...init,
    signal: AbortSignal.timeout(15000),
  });

  const text = await response.text();
  let body = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = { rawText: text };
    }
  }

  return { response, body };
}

function assertApiSuccess(result, label) {
  assert.equal(
    result.response.ok,
    true,
    `${label} expected 2xx, got ${result.response.status}: ${JSON.stringify(result.body)}`,
  );
  assert.equal(result.body?.success, true, `${label} expected success=true.`);
  assert.notEqual(result.body?.data, undefined, `${label} expected response.data.`);
  return result.body.data;
}

function assertApiFailure(result, label) {
  assert.equal(result.response.ok, false, `${label} should fail instead of silently succeeding.`);
  assert.notEqual(result.body?.success, true, `${label} must not report success=true.`);
}

function createDraftPayload(title) {
  return {
    title,
    salaryMode: 'range',
    salaryRange: {
      min: 6100,
      max: 8800,
      months: 13,
    },
    headcount: 2,
    experienceRequirement: '1-3年',
    educationRequirement: '大专',
    accessibilityTags: ['可远程'],
    description: '企业端真实 API 模式自检职位，用于验证 jobs adapter 不会吞真实接口结果或错误态。',
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
    address: '企业端 API 自检路 7 号',
    workAddress: '企业端 API 自检路 7 号',
    latitude: 30.223344,
    longitude: 120.223344,
  };
}

async function assertApiReachable() {
  try {
    const health = await requestJson('/health');
    assert.equal(health.response.ok, true, `API health expected 200, got ${health.response.status}.`);
    assert.equal(health.body?.ok, true, 'API health expected ok=true.');
  } catch (error) {
    throw new Error(`API 3001 不可达，企业端真实 smoke 未执行：${error instanceof Error ? error.message : String(error)}`);
  }
}

async function run() {
  await assertApiReachable();

  const draft = assertApiSuccess(
    await requestJson('/enterprise/jobs/drafts', {
      method: 'POST',
      headers: companyHeaders,
      body: JSON.stringify(createDraftPayload(smokeTitle)),
    }),
    'save draft',
  );

  assert.equal(draft.title, smokeTitle, 'draft title must come from the API response.');
  assert.notEqual(draft.jobId, 'job-1', 'real API smoke must not fall back to mock job identifiers.');
  assert.equal(draft.status, 'draft', 'draft save must return draft status.');

  const detailAfterDraft = assertApiSuccess(
    await requestJson(`/enterprise/jobs/${draft.jobId}`, {
      method: 'GET',
      headers: enterpriseActionHeaders,
    }),
    'get detail after draft',
  );
  assert.equal(detailAfterDraft.jobId, draft.jobId, 'detail must return the created API job id.');
  assert.equal(detailAfterDraft.title, smokeTitle, 'detail must return the created API title.');

  const pending = assertApiSuccess(
    await requestJson(`/enterprise/jobs/${draft.jobId}/submit`, {
      method: 'POST',
      headers: enterpriseActionHeaders,
    }),
    'submit for review',
  );
  assert.equal(pending.status, 'pending_audit', 'submit must return pending_audit status.');
  assert.equal(typeof pending.auditTaskId, 'string', 'submit must return auditTaskId.');
  assert.notEqual(pending.auditTaskId, '', 'submit must return a non-empty auditTaskId.');

  const approved = assertApiSuccess(
    await requestJson(`/admin/job-posting-audit-tasks/${pending.auditTaskId}/reviews`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-admin-session-account-id': smokeReviewerId,
      },
      body: JSON.stringify({
        result: 'approved',
        reviewerId: smokeReviewerId,
      }),
    }),
    'admin approve review',
  );
  assert.equal(approved.status, 'approved', 'admin review must return approved status.');

  const published = assertApiSuccess(
    await requestJson(`/enterprise/jobs/${draft.jobId}/publish`, {
      method: 'POST',
      headers: enterpriseActionHeaders,
    }),
    'publish job',
  );
  assert.equal(published.jobId, draft.jobId, 'publish must keep the same jobId.');
  assert.equal(published.status, 'published', 'publish must return published status.');

  const enterpriseList = assertApiSuccess(
    await requestJson('/enterprise/jobs?page=1&pageSize=20', {
      method: 'GET',
      headers: enterpriseActionHeaders,
    }),
    'enterprise list',
  );

  const listedJob = enterpriseList.items?.find((item) => item.jobId === draft.jobId);
  assert.equal(Boolean(listedJob), true, 'enterprise list must contain the published API job.');
  assert.equal(listedJob?.title, smokeTitle, 'enterprise list must keep the API-created title.');
  assert.equal(listedJob?.status, 'published', 'enterprise list must surface published status from API.');

  const missingJob = await requestJson(`/enterprise/jobs/job-smoke-missing-${runId}`, {
    method: 'GET',
    headers: enterpriseActionHeaders,
  });
  assertApiFailure(missingJob, 'missing job detail');
  assert.equal(
    JSON.stringify(missingJob.body).includes('职位不存在'),
    true,
    'missing job detail must report a safe not-found error instead of mock fallback.',
  );

  console.log('Enterprise job real API smoke passed.');
  console.log(JSON.stringify({
    apiBase,
    acceptanceUrl,
    smokeTitle,
    jobId: draft.jobId,
    auditTaskId: pending.auditTaskId,
    finalStatus: published.status,
    note: '这是企业端验收前置自检结果，待用户在 /jobs 手动验收页面现象。',
  }, null, 2));
}

run().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Enterprise job real API smoke failed: ${message}`);
  process.exitCode = 1;
});
