const runId = `${Date.now()}`;

const DEFAULT_OPTIONS = {
  baseUrl: process.env.NUNYI_ADMIN_JOB_AUDIT_SMOKE_BASE_URL ?? 'http://127.0.0.1:3001',
  pageUrl: process.env.NUNYI_ADMIN_JOB_AUDIT_PAGE_URL ?? 'http://127.0.0.1:3003/audit/job-postings',
  adminToken: process.env.NUNYI_ADMIN_JOB_AUDIT_SMOKE_TOKEN ?? '',
  companyId: process.env.NUNYI_ADMIN_JOB_AUDIT_SMOKE_COMPANY_ID ?? `company-admin-job-audit-smoke-${runId}`,
  accountId: process.env.NUNYI_ADMIN_JOB_AUDIT_SMOKE_ACCOUNT_ID ?? `enterprise-admin-job-audit-smoke-${runId}`,
  companyName: process.env.NUNYI_ADMIN_JOB_AUDIT_SMOKE_COMPANY_NAME ?? '平台职位审核 Smoke 企业',
  title: process.env.NUNYI_ADMIN_JOB_AUDIT_SMOKE_TITLE ?? `平台职位审核 Smoke ${runId}`,
};

const forbiddenResponseTokens = [
  'diagnostics',
  'policySource',
  'runtimeEnforced',
  'productionReady',
  'permissionCode',
  'permissions',
  'roles',
  'sessionRaw',
];

async function main() {
  const options = DEFAULT_OPTIONS;
  if (!options.adminToken) {
    throw new Error('NUNYI_ADMIN_JOB_AUDIT_SMOKE_TOKEN is required for Bearer-authenticated job audit smoke.');
  }
  const companyHeaders = {
    'content-type': 'application/json',
    'x-enterprise-session-company-id': options.companyId,
    'x-enterprise-session-account-id': options.accountId,
    'x-enterprise-session-company-name': encodeURIComponent(options.companyName),
    'x-enterprise-session-company-auth-status': 'approved',
  };
  const adminHeaders = {
    Authorization: `Bearer ${options.adminToken}`,
  };

  const health = await requestJson(options.baseUrl, '/api/v1/health');
  assertRecord(health, 'health');
  assertEqual(health.ok, true, 'health.ok');

  const draft = unwrapSuccessData(
    await requestJson(options.baseUrl, '/api/v1/enterprise/jobs/drafts', {
      method: 'POST',
      headers: companyHeaders,
      body: JSON.stringify(createDraftPayload(options.title)),
    }),
    'create draft',
  );
  assertNoSensitiveLeak(draft, 'create draft');
  assertEqual(draft.title, options.title, 'draft.title');
  assertEqual(draft.status, 'draft', 'draft.status');
  assertNonEmptyString(draft.jobId, 'draft.jobId');

  const submitted = unwrapSuccessData(
    await requestJson(options.baseUrl, `/api/v1/enterprise/jobs/${encodeURIComponent(draft.jobId)}/submit`, {
      method: 'POST',
      headers: {
        'x-enterprise-session-company-id': options.companyId,
        'x-enterprise-session-account-id': options.accountId,
      },
    }),
    'submit audit',
  );
  assertNoSensitiveLeak(submitted, 'submit audit');
  assertEqual(submitted.status, 'pending_audit', 'submitted.status');
  assertNonEmptyString(submitted.auditTaskId, 'submitted.auditTaskId');

  const pendingList = unwrapSuccessData(
    await requestJson(
      options.baseUrl,
      '/api/v1/admin/job-posting-audit-tasks?status=pending_audit&page=1&pageSize=200',
      { headers: adminHeaders },
    ),
    'pending task list',
  );
  assertNoSensitiveLeak(pendingList, 'pending task list');
  assertArray(pendingList.items, 'pending task list.items');
  const pendingTask = pendingList.items.find((item) => item.auditTaskId === submitted.auditTaskId);
  if (!pendingTask) {
    throw new Error(`pending task list did not include auditTaskId ${submitted.auditTaskId}`);
  }
  assertEqual(pendingTask.status, 'pending_audit', 'pending task status');

  const detailBeforeReview = unwrapSuccessData(
    await requestJson(
      options.baseUrl,
      `/api/v1/admin/job-posting-audit-tasks/${encodeURIComponent(submitted.auditTaskId)}`,
      { headers: adminHeaders },
    ),
    'detail before review',
  );
  assertNoSensitiveLeak(detailBeforeReview, 'detail before review');
  assertEqual(detailBeforeReview.jobId, draft.jobId, 'detailBeforeReview.jobId');
  assertEqual(detailBeforeReview.status, 'pending_audit', 'detailBeforeReview.status');

  const reviewResult = unwrapSuccessData(
    await requestJson(
      options.baseUrl,
      `/api/v1/admin/job-posting-audit-tasks/${encodeURIComponent(submitted.auditTaskId)}/reviews`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...adminHeaders,
        },
        body: JSON.stringify({ result: 'approved' }),
      },
    ),
    'approve review',
  );
  assertNoSensitiveLeak(reviewResult, 'approve review');
  assertEqual(reviewResult.status, 'approved', 'reviewResult.status');
  assertEqual(reviewResult.jobId, draft.jobId, 'reviewResult.jobId');

  const detailAfterReview = unwrapSuccessData(
    await requestJson(
      options.baseUrl,
      `/api/v1/admin/job-posting-audit-tasks/${encodeURIComponent(submitted.auditTaskId)}`,
      { headers: adminHeaders },
    ),
    'detail after review',
  );
  assertNoSensitiveLeak(detailAfterReview, 'detail after review');
  assertEqual(detailAfterReview.status, 'approved', 'detailAfterReview.status');

  const approvedList = unwrapSuccessData(
    await requestJson(
      options.baseUrl,
      '/api/v1/admin/job-posting-audit-tasks?status=approved&page=1&pageSize=200',
      { headers: adminHeaders },
    ),
    'approved task list',
  );
  assertNoSensitiveLeak(approvedList, 'approved task list');
  assertArray(approvedList.items, 'approved task list.items');
  const approvedTask = approvedList.items.find((item) => item.auditTaskId === submitted.auditTaskId);
  if (!approvedTask) {
    throw new Error(`approved task list did not include auditTaskId ${submitted.auditTaskId}`);
  }
  assertEqual(approvedTask.status, 'approved', 'approved task status');

  const logDetail = unwrapSuccessData(
    await requestJson(
      options.baseUrl,
      `/api/v1/admin/job-posting-audit-tasks/${encodeURIComponent(submitted.auditTaskId)}/logs?page=1&pageSize=20`,
      { headers: adminHeaders },
    ),
    'review logs',
  );
  assertNoSensitiveLeak(logDetail, 'review logs');
  assertArray(logDetail.logs, 'review logs.logs');
  const logOperations = logDetail.logs.map((log) => log.operation);
  assertIncludes(logOperations, '企业提交职位审核', 'review logs.operations');
  assertIncludes(logOperations, '平台审核通过', 'review logs.operations');

  const summary = {
    smoke: 'admin-job-audit-real-api',
    baseUrl: options.baseUrl,
    pageUrl: options.pageUrl,
    adminAuth: 'Bearer token',
    companyId: options.companyId,
    enterpriseAccountId: options.accountId,
    title: options.title,
    jobId: draft.jobId,
    auditTaskId: submitted.auditTaskId,
    adapterStatusEvidence: {
      pendingListStatus: pendingTask.status,
      detailPendingStatus: detailBeforeReview.status,
      reviewResultStatus: reviewResult.status,
      detailApprovedStatus: detailAfterReview.status,
      approvedListStatus: approvedTask.status,
    },
    expectedUi: {
      route: '/audit/job-postings',
      pendingTab: '待审核',
      approvedTab: '已通过',
      successToast: `${options.title} 已通过`,
      safeFailureMessages: ['加载失败', '操作失败', '任务不存在', '状态已变化', '日志加载失败'],
    },
    logOperations,
  };

  console.log(JSON.stringify(summary, null, 2));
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
    tags: ['平台验收前置自检'],
    accessibilityTags: ['可远程'],
    description: '平台职位审核真实 API smoke，验证审核列表/详情/通过/日志的前置自检链路。',
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
    address: '平台验收前置自检路 7 号',
    latitude: 30.223344,
    longitude: 120.223344,
  };
}

async function requestJson(baseUrl, path, init = {}) {
  const response = await fetch(new URL(path, baseUrl), init);
  const text = await response.text();
  const payload = text ? safeJsonParse(text) : null;

  if (!response.ok) {
    throw new Error(`${init.method ?? 'GET'} ${path} failed with HTTP ${response.status}: ${text}`);
  }

  return payload;
}

function safeJsonParse(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`response is not valid JSON: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function unwrapSuccessData(payload, label) {
  assertRecord(payload, `${label} payload`);
  assertEqual(payload.success, true, `${label}.success`);
  assertRecord(payload.data, `${label}.data`);
  return payload.data;
}

function assertRecord(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${label} must be an object`);
  }
}

function assertArray(value, label) {
  if (!Array.isArray(value)) {
    throw new Error(`${label} must be an array`);
  }
}

function assertEqual(actual, expected, label) {
  if (actual !== expected) {
    throw new Error(`${label} expected ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}`);
  }
}

function assertIncludes(items, expected, label) {
  if (!items.includes(expected)) {
    throw new Error(`${label} must include ${JSON.stringify(expected)}, received ${JSON.stringify(items)}`);
  }
}

function assertNonEmptyString(value, label) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`${label} must be a non-empty string`);
  }
}

function assertNoSensitiveLeak(payload, label) {
  const text = JSON.stringify(payload);
  forbiddenResponseTokens.forEach((token) => {
    if (text.includes(token)) {
      throw new Error(`${label} must not expose ${token}`);
    }
  });
}

void main();
