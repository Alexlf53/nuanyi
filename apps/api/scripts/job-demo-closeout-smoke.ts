import assert from 'node:assert/strict';
import { JobStatus } from '@nuanyi/shared-kernel';

type SmokeMethod = 'GET' | 'POST';

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiFailure {
  success?: false;
  statusCode?: number;
  error?: {
    code?: string;
    message?: string;
  } | string;
  message?: string;
}

interface PageResponse<T> {
  items: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

interface JobPostingDto {
  jobId: string;
  auditTaskId?: string;
  title: string;
  companyId: string;
  companyName: string;
  status: string;
  city: string;
  address?: string;
  salaryMode: string;
  salaryRange?: { min: number; max: number; months: number } | null;
  experienceRequirement?: string;
  educationRequirement?: string;
  benefits?: string[];
  workTime?: string | null;
  description?: string;
  companyDescription?: string | null;
  publishedAt?: string;
}

interface SmokeState {
  uniqueTitle: string;
  city: string;
  jobId?: string;
  auditTaskId?: string;
}

interface SmokeStep {
  name: string;
  method: SmokeMethod;
  path: (state: SmokeState) => string;
  headers?: Record<string, string>;
  body?: (state: SmokeState) => unknown;
  assert: (payload: unknown, state: SmokeState) => void;
}

interface DemoCloseoutSmokeOptions {
  baseUrl: string;
  titlePrefix: string;
  city: string;
}

const DEFAULT_OPTIONS: DemoCloseoutSmokeOptions = {
  baseUrl: process.env.NUNYI_API_SMOKE_BASE_URL ?? 'http://127.0.0.1:3001',
  titlePrefix: process.env.NUNYI_API_JOB_DEMO_SMOKE_TITLE_PREFIX ?? '职位闭环演示',
  city: process.env.NUNYI_API_JOB_DEMO_SMOKE_CITY ?? '杭州市',
};

const companyHeaders = {
  'content-type': 'application/json',
  'x-enterprise-session-company-id': process.env.NUNYI_API_JOB_DEMO_COMPANY_ID ?? 'company-demo-smoke',
  'x-enterprise-session-account-id': process.env.NUNYI_API_JOB_DEMO_ACCOUNT_ID ?? 'enterprise-demo-smoke',
  'x-enterprise-session-company-name': encodeURIComponent(
    process.env.NUNYI_API_JOB_DEMO_COMPANY_NAME ?? '职位闭环演示企业',
  ),
  'x-enterprise-session-company-auth-status': 'approved',
};

const enterpriseActionHeaders = {
  'x-enterprise-session-company-id': companyHeaders['x-enterprise-session-company-id'],
  'x-enterprise-session-account-id': companyHeaders['x-enterprise-session-account-id'],
};

const adminHeaders = {
  'x-admin-session-account-id': process.env.NUNYI_API_JOB_DEMO_ADMIN_ACCOUNT_ID ?? 'admin-demo-smoke-reviewer',
};

export function createDemoCloseoutSmokeSteps(
  options: DemoCloseoutSmokeOptions = DEFAULT_OPTIONS,
): SmokeStep[] {
  return [
    {
      name: 'health',
      method: 'GET',
      path: () => '/api/v1/health',
      assert: (payload) => {
        assertRecord(payload, 'health payload');
        assert.equal(payload.ok, true);
        assert.equal(payload.service, 'nuanyi-api');
      },
    },
    {
      name: 'enterprise create draft',
      method: 'POST',
      path: () => '/api/v1/enterprise/jobs/drafts',
      headers: companyHeaders,
      body: (state) => createJobPayload(state.uniqueTitle, options.city),
      assert: (payload, state) => {
        const draft = unwrapSuccessData<JobPostingDto>(payload, 'enterprise create draft');
        assert.equal(draft.title, state.uniqueTitle);
        assert.equal(draft.status, JobStatus.Draft);
        assert.equal(draft.city, options.city);
        assert.ok(draft.jobId);
        state.jobId = draft.jobId;
      },
    },
    {
      name: 'enterprise submit audit',
      method: 'POST',
      path: (state) => `/api/v1/enterprise/jobs/${requireState(state.jobId, 'jobId')}/submit`,
      headers: enterpriseActionHeaders,
      assert: (payload, state) => {
        const pending = unwrapSuccessData<JobPostingDto>(payload, 'enterprise submit audit');
        assert.equal(pending.status, JobStatus.PendingAudit);
        assert.ok(pending.auditTaskId);
        state.auditTaskId = pending.auditTaskId;
      },
    },
    {
      name: 'admin approve audit',
      method: 'POST',
      path: (state) =>
        `/api/v1/admin/job-posting-audit-tasks/${requireState(state.auditTaskId, 'auditTaskId')}/reviews`,
      headers: {
        ...adminHeaders,
        'content-type': 'application/json',
      },
      body: () => ({
        result: 'approved',
        reviewerId: adminHeaders['x-admin-session-account-id'],
      }),
      assert: (payload) => {
        const approved = unwrapSuccessData<JobPostingDto>(payload, 'admin approve audit');
        assert.equal(approved.status, JobStatus.Approved);
      },
    },
    {
      name: 'enterprise publish job',
      method: 'POST',
      path: (state) => `/api/v1/enterprise/jobs/${requireState(state.jobId, 'jobId')}/publish`,
      headers: enterpriseActionHeaders,
      assert: (payload, state) => {
        const published = unwrapSuccessData<JobPostingDto>(payload, 'enterprise publish job');
        assert.equal(published.jobId, state.jobId);
        assert.equal(published.status, JobStatus.Published);
      },
    },
    {
      name: 'admin audit list all',
      method: 'GET',
      path: () => '/api/v1/admin/job-posting-audit-tasks?page=1&pageSize=20',
      headers: adminHeaders,
      assert: (payload, state) => {
        const list = unwrapSuccessData<PageResponse<JobPostingDto>>(payload, 'admin audit list all');
        assert.ok(list.items.length > 0);
        const item = list.items.find((entry) => entry.jobId === state.jobId);
        assert.ok(item, 'admin audit list all must include demo job');
        assert.equal(item.auditTaskId, state.auditTaskId);
        assert.equal(item.status, JobStatus.Approved);
      },
    },
    {
      name: 'admin audit list approved',
      method: 'GET',
      path: () => '/api/v1/admin/job-posting-audit-tasks?status=approved&page=1&pageSize=20',
      headers: adminHeaders,
      assert: (payload, state) => {
        const list = unwrapSuccessData<PageResponse<JobPostingDto>>(payload, 'admin audit list approved');
        assert.equal(list.items.some((entry) => entry.jobId === state.jobId), true);
      },
    },
    {
      name: 'miniapp public list',
      method: 'GET',
      path: (state) =>
        `/api/v1/miniapp/jobs?keyword=${encodeURIComponent(state.uniqueTitle)}&city=${encodeURIComponent(state.city)}`,
      assert: (payload, state) => {
        const list = unwrapSuccessData<PageResponse<JobPostingDto>>(payload, 'miniapp public list');
        assert.ok(list.items.length > 0);
        const item = list.items.find((entry) => entry.jobId === state.jobId);
        assert.ok(item, 'miniapp public list must include demo job');
        assert.equal(item?.title, state.uniqueTitle);
        assert.equal(item?.status, JobStatus.Published);
        assert.equal(item?.city, state.city);
        assert.equal(item?.salaryMode, 'range');
        assert.equal(item?.companyDescription ?? null, null);
      },
    },
    {
      name: 'miniapp public detail',
      method: 'GET',
      path: (state) => `/api/v1/miniapp/jobs/${requireState(state.jobId, 'jobId')}`,
      assert: (payload, state) => {
        const detail = unwrapSuccessData<JobPostingDto>(payload, 'miniapp public detail');
        assert.equal(detail.jobId, state.jobId);
        assert.equal(detail.title, state.uniqueTitle);
        assert.equal(detail.status, JobStatus.Published);
        assert.equal(detail.city, state.city);
        assert.equal(detail.salaryMode, 'range');
        assert.equal(detail.companyDescription ?? null, null);
        assert.equal(typeof detail.publishedAt, 'string');
      },
    },
  ];
}

async function main() {
  const options = DEFAULT_OPTIONS;
  const state: SmokeState = {
    uniqueTitle: `${options.titlePrefix} ${Date.now()}`,
    city: options.city,
  };
  const steps = createDemoCloseoutSmokeSteps(options);

  for (const step of steps) {
    await runStep(options.baseUrl, step, state);
  }

  console.log(
    `职位闭环演示 smoke 自检通过 (${steps.length} steps, jobId=${state.jobId}, auditTaskId=${state.auditTaskId})`,
  );
  console.log('注意：这是演示 smoke，不代表生产化闭环。');
}

async function runStep(baseUrl: string, step: SmokeStep, state: SmokeState): Promise<void> {
  const response = await fetch(new URL(step.path(state), baseUrl), {
    method: step.method,
    headers: {
      ...(step.body ? { 'content-type': 'application/json' } : {}),
      ...step.headers,
    },
    body: step.body ? JSON.stringify(step.body(state)) : undefined,
  });
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(`${step.name} failed with HTTP ${response.status}: ${JSON.stringify(payload)}`);
  }

  step.assert(payload, state);
  console.log(`ok ${step.name}`);
}

function unwrapSuccessData<T>(payload: unknown, stepName: string): T {
  assertRecord(payload, `${stepName} payload`);
  assert.equal(payload.success, true, `${stepName} must return success=true`);

  return payload.data as T;
}

function assertRecord(value: unknown, name: string): asserts value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${name} must be an object`);
  }
}

function requireState(value: string | undefined, name: string): string {
  if (!value) {
    throw new Error(`missing smoke state: ${name}`);
  }

  return value;
}

function createJobPayload(uniqueTitle: string, city: string) {
  return {
    title: uniqueTitle,
    salaryMode: 'range',
    salaryRange: {
      min: 6200,
      max: 9300,
      months: 13,
    },
    headcount: 2,
    experienceRequirement: '1-3年',
    educationRequirement: '大专',
    tags: ['演示闭环'],
    accessibilityTags: ['公开可见'],
    description: '用于演示企业创建、平台审核、小程序公开可见的职位闭环 smoke。',
    workTime: '周一至周五 09:30-18:30',
    benefits: ['五险一金', '年度体检'],
    province: '浙江省',
    city,
    district: '西湖区',
    address: '演示闭环路 7 号',
    latitude: 30.223344,
    longitude: 120.223344,
  };
}

if (process.argv[1]?.endsWith('job-demo-closeout-smoke.ts')) {
  void main();
}
