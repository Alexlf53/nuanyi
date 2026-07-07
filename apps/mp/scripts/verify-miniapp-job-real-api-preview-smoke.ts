import assert from 'node:assert/strict';
import {
  mapMiniappJobDetailResponse,
  mapMiniappJobListResponse,
  type MiniappJobDetailResponse,
  type MiniappJobListResponse,
} from '../src/adapters/miniapp-job-mapper.ts';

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

interface JobPostingDto {
  jobId: string;
  auditTaskId?: string;
  title: string;
  status: string;
  city: string;
  salaryMode: string;
  salaryRange?: { min: number; max: number; months: number } | null;
}

const API_BASE_URL = 'http://127.0.0.1:3001';
const companyHeaders = {
  'content-type': 'application/json',
  'x-enterprise-session-company-id': 'company-mp-preview-smoke',
  'x-enterprise-session-account-id': 'enterprise-mp-preview-smoke',
  'x-enterprise-session-company-name': encodeURIComponent('小程序预览联调企业'),
  'x-enterprise-session-company-auth-status': 'approved',
};
const enterpriseActionHeaders = {
  'x-enterprise-session-company-id': companyHeaders['x-enterprise-session-company-id'],
  'x-enterprise-session-account-id': companyHeaders['x-enterprise-session-account-id'],
};

async function requestJson<T>(path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${API_BASE_URL}${path}`, init);
  const body = await response.json() as T;

  return { status: response.status, body };
}

function assertSuccess<T>({ status, body }: { status: number; body: ApiSuccess<T> | ApiFailure }): T {
  assert.equal(status >= 200 && status < 300, true, `expected 2xx response, got ${status}`);
  assert.equal(body.success, true);

  return (body as ApiSuccess<T>).data;
}

function createJobPayload(uniqueTitle: string) {
  return {
    title: uniqueTitle,
    salaryMode: 'range',
    salaryRange: {
      min: 6300,
      max: 9100,
      months: 13,
    },
    headcount: 2,
    experienceRequirement: '1-3年',
    educationRequirement: '大专',
    tags: ['预览自检'],
    accessibilityTags: ['可远程'],
    description: '用于小程序本机预览 list/detail API 验收前置自检。',
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
    address: '预览联调路 7 号',
    latitude: 30.223344,
    longitude: 120.223344,
  };
}

async function main() {
  const health = await requestJson<{ ok?: boolean; service?: string }>('/api/v1/health');
  assert.equal(health.status, 200, 'api health must return HTTP 200 before preview smoke');
  assert.equal(health.body.ok, true, 'api health must report ok=true before preview smoke');

  const uniqueTitle = `小程序预览联调职位 ${Date.now()}`;

  const draft = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>('/api/v1/enterprise/jobs/drafts', {
      method: 'POST',
      headers: companyHeaders,
      body: JSON.stringify(createJobPayload(uniqueTitle)),
    }),
  );
  assert.equal(draft.title, uniqueTitle);

  const pending = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(`/api/v1/enterprise/jobs/${draft.jobId}/submit`, {
      method: 'POST',
      headers: enterpriseActionHeaders,
    }),
  );
  assert.equal(typeof pending.auditTaskId, 'string');
  assert.notEqual(pending.auditTaskId, '');

  const approved = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      `/api/v1/admin/job-posting-audit-tasks/${pending.auditTaskId}/reviews`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-admin-session-account-id': 'admin-mp-preview-smoke',
        },
        body: JSON.stringify({
          result: 'approved',
          reviewerId: 'admin-mp-preview-smoke',
        }),
      },
    ),
  );
  assert.equal(approved.status, 'approved');

  const published = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(`/api/v1/enterprise/jobs/${draft.jobId}/publish`, {
      method: 'POST',
      headers: enterpriseActionHeaders,
    }),
  );
  assert.equal(published.status, 'published');

  const listResponse = assertSuccess<MiniappJobListResponse>(
    await requestJson<ApiSuccess<MiniappJobListResponse> | ApiFailure>(
      `/api/v1/miniapp/jobs?keyword=${encodeURIComponent(uniqueTitle)}&city=${encodeURIComponent('杭州市')}`,
    ),
  );
  const listedJobs = mapMiniappJobListResponse(listResponse);
  assert.equal(listedJobs.length >= 1, true, 'miniapp job list should return at least one published job');
  const listedJob = listedJobs.find((job) => job.id === published.jobId);
  assert.ok(listedJob, 'miniapp job list should include the published job');
  assert.equal(listedJob?.title, uniqueTitle);
  assert.equal(listedJob?.statusText, '已上架，可投递');

  const detailResponse = assertSuccess<MiniappJobDetailResponse>(
    await requestJson<ApiSuccess<MiniappJobDetailResponse> | ApiFailure>(`/api/v1/miniapp/jobs/${published.jobId}`),
  );
  const detail = mapMiniappJobDetailResponse(detailResponse);
  assert.ok(detail, 'miniapp job detail should map the published job');
  assert.equal(detail?.id, published.jobId);
  assert.equal(detail?.title, uniqueTitle);
  assert.equal(detail?.statusText, '已上架，可投递');

  const missingDetail = await requestJson<ApiSuccess<MiniappJobDetailResponse> | ApiFailure>(
    '/api/v1/miniapp/jobs/job-preview-smoke-missing',
  );
  assert.equal(missingDetail.status, 404, 'missing miniapp job detail should stay 404');
  assert.notEqual((missingDetail.body as ApiSuccess<MiniappJobDetailResponse>).success, true);

  console.info(
    JSON.stringify({
      ok: true,
      apiBase: API_BASE_URL,
      previewOnly: true,
      title: uniqueTitle,
      jobId: published.jobId,
      listCount: listedJobs.length,
      detailId: detail?.id ?? null,
      note: '127.0.0.1:3001 only works for local preview; physical devices need a LAN VITE_MP_API_BASE_URL.',
    }),
  );
}

void main();
