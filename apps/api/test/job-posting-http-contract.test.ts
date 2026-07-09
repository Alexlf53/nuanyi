import 'reflect-metadata';

import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { JobStatus, standardJobCatalogItems } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { JOB_POSTING_REPOSITORY, JobPostingRecord, JobPostingRepositoryPort } from '../src/modules/domain/jobs/job-posting.contracts';

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiFailure {
  success?: false;
  statusCode?: number;
  error: {
    code?: string;
    message: string;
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
  standardJobCode?: string;
  standardJobName?: string;
  companyId: string;
  companyName: string;
  status: string;
  headcount?: number;
  city: string;
  province?: string;
  district?: string;
  address?: string;
  salaryMode: string;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryMonths?: number | null;
  salaryRange?: { min: number; max: number; months: number } | null;
  experienceRequirement?: string;
  educationRequirement?: string;
  tags?: string[];
  accessibilityTags?: string[];
  benefits?: string[];
  workTime?: string | null;
  description?: string;
  companyDescription?: string | null;
  publishedAt?: string;
  updatedAt?: string;
  rejectReason?: string | null;
}

const companyHeaders = {
  'content-type': 'application/json',
  'x-enterprise-session-company-id': 'company-http-contract',
  'x-enterprise-session-account-id': 'enterprise-http-contract',
  'x-enterprise-session-company-name': encodeURIComponent('HTTP 合同企业'),
  'x-enterprise-session-company-auth-status': 'approved',
};

const enterpriseActionHeaders = {
  'x-enterprise-session-company-id': companyHeaders['x-enterprise-session-company-id'],
  'x-enterprise-session-account-id': companyHeaders['x-enterprise-session-account-id'],
};

async function createHttpContractApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  const storeDir = mkdtempSync(join(tmpdir(), 'nuanyi-api-job-http-contract-'));
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  process.env.NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION = '0';
  process.env.NUNYI_API_JOB_POSTING_RUNTIME_PROVIDER = 'devFile';
  process.env.NUNYI_API_JOB_POSTING_STORE_FILE = join(storeDir, 'job-posting-store.json');
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  return { app, baseUrl: await app.getUrl() };
}

async function requestJson<T>(
  baseUrl: string,
  path: string,
  init?: RequestInit,
): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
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
      min: 6100,
      max: 8800,
      months: 13,
    },
    headcount: 2,
    experienceRequirement: '1-3年',
    educationRequirement: '大专',
    tags: ['HTTP合同'],
    accessibilityTags: ['可远程'],
    description: '用于锁定企业发布到小程序公开列表和详情的 HTTP 合同。',
    workTime: '周一至周五 09:30-18:30',
    benefits: ['五险一金', '年度体检'],
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
    address: 'HTTP 合同路 7 号',
    latitude: 30.223344,
    longitude: 120.223344,
  };
}

async function runStandardJobCatalogPublishPayloadContract(baseUrl: string) {
  const catalogItem = standardJobCatalogItems.find((item) => item.code === 'OCC-CS-001') ?? standardJobCatalogItems[0];
  assert.ok(catalogItem, 'expected shared standard job catalog seed');

  const draft = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      '/api/v1/enterprise/jobs/drafts',
      {
        method: 'POST',
        headers: companyHeaders,
        body: JSON.stringify({
          ...createJobPayload(catalogItem.name),
          standardJobCode: catalogItem.code,
          standardJobName: catalogItem.name,
          standardJob: catalogItem,
        }),
      },
    ),
  );

  assert.equal(draft.title, catalogItem.name);
  assert.equal(draft.status, JobStatus.Draft);
  assert.equal(draft.standardJobCode, catalogItem.code);
  assert.equal(draft.standardJobName, catalogItem.name);

  const pending = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      `/api/v1/enterprise/jobs/${draft.jobId}/submit`,
      {
        method: 'POST',
        headers: enterpriseActionHeaders,
      },
    ),
  );
  const approved = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      `/api/v1/admin/job-posting-audit-tasks/${pending.auditTaskId}/reviews`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-admin-session-account-id': 'admin-http-contract-reviewer',
        },
        body: JSON.stringify({
          result: 'approved',
          reviewerId: 'admin-http-contract-reviewer',
        }),
      },
    ),
  );
  const published = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      `/api/v1/enterprise/jobs/${draft.jobId}/publish`,
      {
        method: 'POST',
        headers: enterpriseActionHeaders,
      },
    ),
  );
  assert.equal(approved.status, JobStatus.Approved);
  assert.equal(published.status, JobStatus.Published);

  const detail = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      `/api/v1/miniapp/jobs/${draft.jobId}`,
    ),
  );
  const list = assertSuccess<PageResponse<JobPostingDto>>(
    await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
      baseUrl,
      `/api/v1/miniapp/jobs?keyword=${encodeURIComponent(catalogItem.name)}`,
    ),
  );
  assert.equal(detail.standardJobName, catalogItem.name);
  const listed = list.items.find((item) => item.jobId === draft.jobId);
  assert.equal(listed?.standardJobName, catalogItem.name);
}

async function runMiniappPublicJobDetailVisibilityContract(baseUrl: string) {
  const draft = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      '/api/v1/enterprise/jobs/drafts',
      {
        method: 'POST',
        headers: companyHeaders,
        body: JSON.stringify(createJobPayload(`HTTP 详情可见性草稿 ${Date.now()}`)),
      },
    ),
  );

  const draftDetail = await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
    baseUrl,
    `/api/v1/miniapp/jobs/${draft.jobId}`,
  );
  assert.equal(draftDetail.status, 404);
  assert.notEqual(draftDetail.body.success, true);
  assert.equal(JSON.stringify(draftDetail.body).includes('职位不存在'), true);

  const pending = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      `/api/v1/enterprise/jobs/${draft.jobId}/submit`,
      {
        method: 'POST',
        headers: enterpriseActionHeaders,
      },
    ),
  );
  assert.equal(pending.status, JobStatus.PendingAudit);

  const pendingDetail = await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
    baseUrl,
    `/api/v1/miniapp/jobs/${draft.jobId}`,
  );
  assert.equal(pendingDetail.status, 404);
  assert.notEqual(pendingDetail.body.success, true);
  assert.equal(JSON.stringify(pendingDetail.body).includes('职位不存在'), true);

  const approved = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      `/api/v1/admin/job-posting-audit-tasks/${pending.auditTaskId}/reviews`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-admin-session-account-id': 'admin-http-contract-reviewer',
        },
        body: JSON.stringify({
          result: 'approved',
          reviewerId: 'admin-http-contract-reviewer',
        }),
      },
    ),
  );
  assert.equal(approved.status, JobStatus.Approved);

  const approvedDetail = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      `/api/v1/miniapp/jobs/${draft.jobId}`,
    ),
  );
  assert.equal(approvedDetail.jobId, draft.jobId);
  assert.equal(approvedDetail.status, JobStatus.Published);
  assert.equal('auditTaskId' in approvedDetail, false);
  assert.equal('rejectReason' in approvedDetail, false);

  const offline = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      `/api/v1/enterprise/jobs/${draft.jobId}/offline`,
      {
        method: 'POST',
        headers: enterpriseActionHeaders,
      },
    ),
  );
  assert.equal(offline.status, JobStatus.Offline);

  const offlineDetail = await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
    baseUrl,
    `/api/v1/miniapp/jobs/${draft.jobId}`,
  );
  assert.equal(offlineDetail.status, 404);
  assert.notEqual(offlineDetail.body.success, true);
  assert.equal(JSON.stringify(offlineDetail.body).includes('职位不存在'), true);
}

async function runMiniappPublicListVisibilitySeamContract(baseUrl: string) {
  const catalogItem = standardJobCatalogItems.find((item) => item.code === 'OCC-CS-001') ?? standardJobCatalogItems[0];
  assert.ok(catalogItem, 'expected shared standard job catalog seed');

  const draft = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      '/api/v1/enterprise/jobs/drafts',
      {
        method: 'POST',
        headers: companyHeaders,
        body: JSON.stringify(createJobPayload(catalogItem.name)),
      },
    ),
  );

  const pending = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      `/api/v1/enterprise/jobs/${draft.jobId}/submit`,
      {
        method: 'POST',
        headers: enterpriseActionHeaders,
      },
    ),
  );

  assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      `/api/v1/admin/job-posting-audit-tasks/${pending.auditTaskId}/reviews`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-admin-session-account-id': 'admin-http-contract-reviewer',
        },
        body: JSON.stringify({
          result: 'approved',
          reviewerId: 'admin-http-contract-reviewer',
        }),
      },
    ),
  );

  const published = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      `/api/v1/enterprise/jobs/${draft.jobId}/publish`,
      {
        method: 'POST',
        headers: enterpriseActionHeaders,
      },
    ),
  );

  const publicList = assertSuccess<PageResponse<JobPostingDto>>(
    await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
      baseUrl,
      `/api/v1/miniapp/jobs?keyword=${encodeURIComponent(catalogItem.name)}`,
    ),
  );

  const listed = publicList.items.find((item) => item.jobId === published.jobId);
  assert.equal(listed?.title, catalogItem.name);
  assert.equal(listed?.status, JobStatus.Published);
  assert.equal(publicList.pagination.totalItems >= 1, true);
}

async function runAdminJobPostingAuditLogsQueryBoundaryContract(baseUrl: string) {
  const draft = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      '/api/v1/enterprise/jobs/drafts',
      {
        method: 'POST',
        headers: companyHeaders,
        body: JSON.stringify(createJobPayload(`HTTP 审核日志分页 ${Date.now()}`)),
      },
    ),
  );
  const pending = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      `/api/v1/enterprise/jobs/${draft.jobId}/submit`,
      {
        method: 'POST',
        headers: enterpriseActionHeaders,
      },
    ),
  );

  const invalidLogsPage = await requestJson<ApiFailure>(
    baseUrl,
    `/api/v1/admin/job-posting-audit-tasks/${pending.auditTaskId}/logs?page=0&pageSize=10`,
    {
      headers: {
        'x-admin-session-account-id': 'admin-http-contract-reviewer',
      },
    },
  );
  assert.equal(invalidLogsPage.status, 400);
  assert.notEqual(invalidLogsPage.body.success, true);
  assert.equal(JSON.stringify(invalidLogsPage.body).includes('职位审核分页参数 page 不合法'), true);

  const invalidLogsPageSize = await requestJson<ApiFailure>(
    baseUrl,
    `/api/v1/admin/job-posting-audit-tasks/${pending.auditTaskId}/logs?page=1&pageSize=0`,
    {
      headers: {
        'x-admin-session-account-id': 'admin-http-contract-reviewer',
      },
    },
  );
  assert.equal(invalidLogsPageSize.status, 400);
  assert.notEqual(invalidLogsPageSize.body.success, true);
  assert.equal(JSON.stringify(invalidLogsPageSize.body).includes('职位审核分页参数 pageSize 不合法'), true);
}

function createPublishedJobRecord(index: number, overrides: Partial<JobPostingRecord> = {}): Omit<JobPostingRecord, 'jobId' | 'jobGroupId'> {
  const publishedAt = overrides.publishedAt ?? `2026-07-08T10:${String(index).padStart(2, '0')}:00.000Z`;
  const companyId = overrides.companyId ?? `company-pagination-${String(index).padStart(2, '0')}`;

  return {
    title: overrides.title ?? `分页合同职位 ${String(index).padStart(2, '0')}`,
    companyId,
    companyName: overrides.companyName ?? `分页合同企业 ${String(index).padStart(2, '0')}`,
    status: overrides.status ?? JobStatus.Published,
    rejectReason: overrides.rejectReason ?? null,
    publisherAccountId: overrides.publisherAccountId ?? 'enterprise-pagination-contract',
    createdAt: overrides.createdAt ?? publishedAt,
    updatedAt: overrides.updatedAt ?? publishedAt,
    latestUpdatedAt: overrides.latestUpdatedAt ?? publishedAt,
    publishedAt,
    reviewedAt: overrides.reviewedAt ?? publishedAt,
    salaryMode: overrides.salaryMode ?? 'range',
    salaryRange: overrides.salaryRange ?? { min: 6000 + index, max: 9000 + index, months: 13 },
    salaryMin: overrides.salaryMin ?? 6000 + index,
    salaryMax: overrides.salaryMax ?? 9000 + index,
    salaryMonths: overrides.salaryMonths ?? 13,
    headcount: overrides.headcount ?? 1,
    experienceRequirement: overrides.experienceRequirement ?? '1-3年',
    educationRequirement: overrides.educationRequirement ?? '大专',
    tags: overrides.tags ?? ['分页合同'],
    accessibilityTags: overrides.accessibilityTags ?? ['公开可见'],
    benefits: overrides.benefits ?? ['五险一金'],
    description: overrides.description ?? '用于锁定小程序公开职位分页契约。',
    workTime: overrides.workTime ?? '周一至周五 09:30-18:30',
    province: overrides.province ?? '浙江省',
    city: overrides.city ?? '杭州市',
    district: overrides.district ?? '西湖区',
    address: overrides.address ?? `分页合同路 ${index} 号`,
    latitude: overrides.latitude ?? 30.2 + index / 1000,
    longitude: overrides.longitude ?? 120.2 + index / 1000,
    auditTaskId: overrides.auditTaskId,
    auditType: overrides.auditType,
    offlineAt: overrides.offlineAt,
  };
}

async function runRejectedEditResubmitHttpContract(baseUrl: string) {
  const uniqueTitle = `HTTP 驳回重提 ${Date.now()}`;
  const draft = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      '/api/v1/enterprise/jobs/drafts',
      {
        method: 'POST',
        headers: companyHeaders,
        body: JSON.stringify(createJobPayload(uniqueTitle)),
      },
    ),
  );
  assert.equal(draft.status, JobStatus.Draft);

  const firstPending = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      `/api/v1/enterprise/jobs/${draft.jobId}/submit`,
      {
        method: 'POST',
        headers: enterpriseActionHeaders,
      },
    ),
  );
  assert.equal(firstPending.status, JobStatus.PendingAudit);
  assert.equal(typeof firstPending.auditTaskId, 'string');

  const rejected = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      `/api/v1/admin/job-posting-audit-tasks/${firstPending.auditTaskId}/reviews`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-admin-session-account-id': 'admin-http-contract-reviewer',
        },
        body: JSON.stringify({
          result: 'rejected',
          reviewerId: 'admin-http-contract-reviewer',
          rejectReason: '职位描述需要补充服务对象和工作时间',
        }),
      },
    ),
  );
  assert.equal(rejected.status, JobStatus.AuditRejected);
  assert.equal(rejected.rejectReason, '职位描述需要补充服务对象和工作时间');

  const rejectedEnterpriseDetail = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      `/api/v1/enterprise/jobs/${draft.jobId}`,
      {
        headers: enterpriseActionHeaders,
      },
    ),
  );
  assert.equal(rejectedEnterpriseDetail.status, JobStatus.AuditRejected);
  assert.equal(rejectedEnterpriseDetail.rejectReason, '职位描述需要补充服务对象和工作时间');

  const editedDraft = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      '/api/v1/enterprise/jobs/drafts',
      {
        method: 'POST',
        headers: companyHeaders,
        body: JSON.stringify({
          ...createJobPayload(`${uniqueTitle}（已补充）`),
          jobId: draft.jobId,
          description: '补充了服务对象、排班方式和岗位职责，用于驳回后重新提交演示合同。',
          workTime: '周二至周六 10:00-19:00',
          benefits: ['五险一金', '年度体检', '节日福利'],
        }),
      },
    ),
  );
  assert.equal(editedDraft.jobId, draft.jobId);
  assert.equal(editedDraft.status, JobStatus.Draft);
  assert.equal(editedDraft.title, `${uniqueTitle}（已补充）`);
  assert.equal(editedDraft.rejectReason ?? null, null);

  const secondPending = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      `/api/v1/enterprise/jobs/${draft.jobId}/submit`,
      {
        method: 'POST',
        headers: enterpriseActionHeaders,
      },
    ),
  );
  assert.equal(secondPending.status, JobStatus.PendingAudit);
  assert.equal(typeof secondPending.auditTaskId, 'string');
  assert.notEqual(secondPending.auditTaskId, firstPending.auditTaskId);
  assert.equal(secondPending.jobId, draft.jobId);
  assert.equal(secondPending.title, `${uniqueTitle}（已补充）`);
  assert.equal(secondPending.standardJobCode, draft.standardJobCode);
  assert.equal(secondPending.standardJobName, draft.standardJobName);
  assert.equal(secondPending.companyId, draft.companyId);
  assert.equal(secondPending.companyName, draft.companyName);

  const adminPendingAuditTasks = assertSuccess<PageResponse<JobPostingDto>>(
    await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
      baseUrl,
      '/api/v1/admin/job-posting-audit-tasks?status=pending_audit&page=1&pageSize=20',
      {
        headers: {
          'x-admin-session-account-id': 'admin-http-contract-reviewer',
        },
      },
    ),
  );
  const currentPendingTask = adminPendingAuditTasks.items.find((item) => item.jobId === draft.jobId);
  assert.equal(currentPendingTask?.auditTaskId, secondPending.auditTaskId);
  assert.equal(currentPendingTask?.status, JobStatus.PendingAudit);
  assert.equal(currentPendingTask?.title, `${uniqueTitle}（已补充）`);
  assert.equal(currentPendingTask?.standardJobCode, draft.standardJobCode);
  assert.equal(currentPendingTask?.standardJobName, draft.standardJobName);

  const staleReviewAttempt = await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
    baseUrl,
    `/api/v1/admin/job-posting-audit-tasks/${firstPending.auditTaskId}/reviews`,
    {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-admin-session-account-id': 'admin-http-contract-reviewer',
      },
      body: JSON.stringify({
        result: 'approved',
        reviewerId: 'admin-http-contract-reviewer',
      }),
    },
  );
  assert.equal(staleReviewAttempt.status, 404);
  assert.notEqual(staleReviewAttempt.body.success, true);
  assert.equal(JSON.stringify(staleReviewAttempt.body).includes('职位审核任务不存在'), true);

  const approved = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      `/api/v1/admin/job-posting-audit-tasks/${secondPending.auditTaskId}/reviews`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-admin-session-account-id': 'admin-http-contract-reviewer',
        },
        body: JSON.stringify({
          result: 'approved',
          reviewerId: 'admin-http-contract-reviewer',
        }),
      },
    ),
  );
  assert.equal(approved.status, JobStatus.Approved);
  assert.equal(approved.rejectReason ?? null, null);
  assert.equal(approved.jobId, draft.jobId);
  assert.equal(approved.title, `${uniqueTitle}（已补充）`);
  assert.equal(approved.standardJobCode, draft.standardJobCode);
  assert.equal(approved.standardJobName, draft.standardJobName);

  const adminApprovedAuditTasks = assertSuccess<PageResponse<JobPostingDto>>(
    await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
      baseUrl,
      '/api/v1/admin/job-posting-audit-tasks?status=approved&page=1&pageSize=20',
      {
        headers: {
          'x-admin-session-account-id': 'admin-http-contract-reviewer',
        },
      },
    ),
  );
  const approvedTask = adminApprovedAuditTasks.items.find((item) => item.jobId === draft.jobId);
  assert.equal(approvedTask?.auditTaskId, secondPending.auditTaskId);
  assert.equal(approvedTask?.status, JobStatus.Approved);
  assert.equal(approvedTask?.title, `${uniqueTitle}（已补充）`);
  assert.equal(approvedTask?.standardJobCode, draft.standardJobCode);
  assert.equal(approvedTask?.standardJobName, draft.standardJobName);

  const invalidStatusQuery = await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
    baseUrl,
    '/api/v1/admin/job-posting-audit-tasks?status=not-a-real-status&page=1&pageSize=20',
    {
      headers: {
        'x-admin-session-account-id': 'admin-http-contract-reviewer',
      },
    },
  );
  assert.equal(invalidStatusQuery.status, 400);
  assert.notEqual(invalidStatusQuery.body.success, true);
  assert.equal(JSON.stringify(invalidStatusQuery.body).includes('职位审核状态无效'), true);

  const invalidAuditTypeQuery = await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
    baseUrl,
    '/api/v1/admin/job-posting-audit-tasks?auditType=not-a-real-audit-type&page=1&pageSize=20',
    {
      headers: {
        'x-admin-session-account-id': 'admin-http-contract-reviewer',
      },
    },
  );
  assert.equal(invalidAuditTypeQuery.status, 400);
  assert.notEqual(invalidAuditTypeQuery.body.success, true);
  assert.equal(JSON.stringify(invalidAuditTypeQuery.body).includes('职位审核类型无效'), true);

  const invalidPageQuery = await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
    baseUrl,
    '/api/v1/admin/job-posting-audit-tasks?status=approved&page=0&pageSize=20',
    {
      headers: {
        'x-admin-session-account-id': 'admin-http-contract-reviewer',
      },
    },
  );
  assert.equal(invalidPageQuery.status, 400);
  assert.notEqual(invalidPageQuery.body.success, true);
  assert.equal(JSON.stringify(invalidPageQuery.body).includes('职位审核分页参数 page 不合法'), true);

  const list = assertSuccess<PageResponse<JobPostingDto>>(
    await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
      baseUrl,
      `/api/v1/miniapp/jobs?keyword=${encodeURIComponent(`${uniqueTitle}（已补充）`)}&city=${encodeURIComponent('杭州市')}`,
    ),
  );
  const listed = list.items.find((item) => item.jobId === draft.jobId);
  assert.equal(listed?.status, JobStatus.Published);
  assert.equal(listed?.title, `${uniqueTitle}（已补充）`);
  assert.deepEqual(listed?.benefits, ['五险一金', '年度体检', '节日福利']);
  assert.equal(listed?.workTime, '周二至周六 10:00-19:00');
  assert.equal(listed?.standardJobCode, draft.standardJobCode);
  assert.equal(listed?.standardJobName, draft.standardJobName);

  const detail = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      `/api/v1/miniapp/jobs/${draft.jobId}`,
    ),
  );
  assert.equal(detail.jobId, draft.jobId);
  assert.equal(detail.status, JobStatus.Published);
  assert.equal(detail.title, `${uniqueTitle}（已补充）`);
  assert.equal(detail.description, '补充了服务对象、排班方式和岗位职责，用于驳回后重新提交演示合同。');
  assert.equal(detail.standardJobCode, draft.standardJobCode);
  assert.equal(detail.standardJobName, draft.standardJobName);
  assert.equal('rejectReason' in detail, false);
}

async function runMiniappPublicListPaginationContract(app: INestApplication, baseUrl: string) {
  const repository = app.get<JobPostingRepositoryPort>(JOB_POSTING_REPOSITORY);
  const samePublishedAt = '2026-07-08T12:00:00.000Z';

  for (let index = 0; index < 19; index += 1) {
    repository.save(createPublishedJobRecord(index));
  }

  const sameA = repository.save(
    createPublishedJobRecord(19, {
      title: '分页合同同时间 A',
      companyId: 'company-a',
      publishedAt: samePublishedAt,
      createdAt: samePublishedAt,
      updatedAt: samePublishedAt,
      latestUpdatedAt: samePublishedAt,
      reviewedAt: samePublishedAt,
    }),
  );
  const sameB = repository.save(
    createPublishedJobRecord(20, {
      title: '分页合同同时间 B',
      companyId: 'company-b',
      publishedAt: samePublishedAt,
      createdAt: samePublishedAt,
      updatedAt: samePublishedAt,
      latestUpdatedAt: samePublishedAt,
      reviewedAt: samePublishedAt,
    }),
  );

  const defaultPage = assertSuccess<PageResponse<JobPostingDto>>(
    await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
      baseUrl,
      `/api/v1/miniapp/jobs?keyword=${encodeURIComponent('分页合同')}`,
    ),
  );
  assert.equal(defaultPage.pagination.page, 1);
  assert.equal(defaultPage.pagination.pageSize, 20);
  assert.equal(defaultPage.pagination.totalItems, 21);
  assert.equal(defaultPage.pagination.totalPages, 2);
  assert.equal(defaultPage.items.length, 20);
  assert.deepEqual(
    defaultPage.items.slice(0, 3).map((item) => item.jobId),
    [sameB.jobId, sameA.jobId, 'job-19'],
  );

  const secondPage = assertSuccess<PageResponse<JobPostingDto>>(
    await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
      baseUrl,
      `/api/v1/miniapp/jobs?keyword=${encodeURIComponent('分页合同')}&page=2&pageSize=20`,
    ),
  );
  assert.equal(secondPage.pagination.page, 2);
  assert.equal(secondPage.pagination.pageSize, 20);
  assert.equal(secondPage.pagination.totalItems, 21);
  assert.equal(secondPage.pagination.totalPages, 2);
  assert.equal(secondPage.items.length, 1);
  assert.equal(secondPage.items[0]?.title, '分页合同职位 00');

  const narrowPage = assertSuccess<PageResponse<JobPostingDto>>(
    await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
      baseUrl,
      `/api/v1/miniapp/jobs?keyword=${encodeURIComponent('分页合同')}&page=1&pageSize=5`,
    ),
  );
  assert.equal(narrowPage.pagination.page, 1);
  assert.equal(narrowPage.pagination.pageSize, 5);
  assert.equal(narrowPage.pagination.totalItems, 21);
  assert.equal(narrowPage.pagination.totalPages, 5);
  assert.equal(narrowPage.items.length, 5);
  assert.deepEqual(
    narrowPage.items.slice(0, 3).map((item) => item.jobId),
    [sameB.jobId, sameA.jobId, 'job-19'],
  );
}

async function runEnterpriseToMiniappPublicJobHttpContract() {
  const { app, baseUrl } = await createHttpContractApp();

  try {
    await runMiniappPublicListPaginationContract(app, baseUrl);
    await runStandardJobCatalogPublishPayloadContract(baseUrl);
    await runMiniappPublicListVisibilitySeamContract(baseUrl);
    await runMiniappPublicJobDetailVisibilityContract(baseUrl);
    await runAdminJobPostingAuditLogsQueryBoundaryContract(baseUrl);

    const uniqueTitle = `HTTP 职位闭环 ${Date.now()}`;
    const draft = assertSuccess<JobPostingDto>(
      await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
        baseUrl,
        '/api/v1/enterprise/jobs/drafts',
        {
          method: 'POST',
          headers: companyHeaders,
          body: JSON.stringify(createJobPayload(uniqueTitle)),
        },
      ),
    );
    assert.equal(draft.title, uniqueTitle);
    assert.equal(draft.status, JobStatus.Draft);
    assert.notEqual(draft.jobId, 'job-acceptance-default');

    const pending = assertSuccess<JobPostingDto>(
      await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
        baseUrl,
        `/api/v1/enterprise/jobs/${draft.jobId}/submit`,
        {
          method: 'POST',
          headers: enterpriseActionHeaders,
        },
      ),
    );
    assert.equal(pending.status, JobStatus.PendingAudit);
    assert.equal(typeof pending.auditTaskId, 'string');
    assert.notEqual(pending.auditTaskId, '');
    assert.equal(pending.standardJobCode, draft.standardJobCode);
    assert.equal(pending.standardJobName, draft.standardJobName);

    const enterpriseList = assertSuccess<PageResponse<JobPostingDto>>(
      await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
        baseUrl,
        '/api/v1/enterprise/jobs?page=1&pageSize=20',
        {
          headers: companyHeaders,
        },
      ),
    );
    const enterpriseListItem = enterpriseList.items.find((item) => item.jobId === draft.jobId);
    assert.equal(enterpriseListItem?.standardJobCode, draft.standardJobCode);
    assert.equal(enterpriseListItem?.standardJobName, draft.standardJobName);

    const enterpriseDetail = assertSuccess<JobPostingDto>(
      await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
        baseUrl,
        `/api/v1/enterprise/jobs/${draft.jobId}`,
        {
          headers: companyHeaders,
        },
      ),
    );
    assert.equal(enterpriseDetail.standardJobCode, draft.standardJobCode);
    assert.equal(enterpriseDetail.standardJobName, draft.standardJobName);

    const approved = assertSuccess<JobPostingDto>(
      await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
        baseUrl,
        `/api/v1/admin/job-posting-audit-tasks/${pending.auditTaskId}/reviews`,
        {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'x-admin-session-account-id': 'admin-http-contract-reviewer',
          },
          body: JSON.stringify({
            result: 'approved',
            reviewerId: 'admin-http-contract-reviewer',
          }),
        },
      ),
    );
    assert.equal(approved.status, JobStatus.Approved);

    const published = assertSuccess<JobPostingDto>(
      await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
        baseUrl,
        `/api/v1/enterprise/jobs/${draft.jobId}/publish`,
        {
          method: 'POST',
          headers: enterpriseActionHeaders,
        },
      ),
    );
    assert.equal(published.jobId, draft.jobId);
    assert.equal(published.status, JobStatus.Published);

    const adminAllAuditTasks = assertSuccess<PageResponse<JobPostingDto>>(
      await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
        baseUrl,
        '/api/v1/admin/job-posting-audit-tasks?page=1&pageSize=20',
        {
          headers: {
            'x-admin-session-account-id': 'admin-http-contract-reviewer',
          },
        },
      ),
    );
    const adminPublishedTask = adminAllAuditTasks.items.find((item) => item.jobId === published.jobId);
    assert.equal(adminPublishedTask?.auditTaskId, pending.auditTaskId);
    assert.equal(adminPublishedTask?.status, JobStatus.Approved);
    assert.equal(adminPublishedTask?.standardJobCode, draft.standardJobCode);
    assert.equal(adminPublishedTask?.standardJobName, draft.standardJobName);

    const adminApprovedAuditTasks = assertSuccess<PageResponse<JobPostingDto>>(
      await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
        baseUrl,
        '/api/v1/admin/job-posting-audit-tasks?status=approved&page=1&pageSize=20',
        {
          headers: {
            'x-admin-session-account-id': 'admin-http-contract-reviewer',
          },
        },
      ),
    );
    const adminApprovedTask = adminApprovedAuditTasks.items.find((item) => item.jobId === published.jobId);
    assert.equal(Boolean(adminApprovedTask), true);
    assert.equal(adminApprovedTask?.standardJobCode, draft.standardJobCode);
    assert.equal(adminApprovedTask?.standardJobName, draft.standardJobName);

    const adminDetail = assertSuccess<JobPostingDto>(
      await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
        baseUrl,
        `/api/v1/admin/job-posting-audit-tasks/${pending.auditTaskId}`,
        {
          headers: {
            'x-admin-session-account-id': 'admin-http-contract-reviewer',
          },
        },
      ),
    );
    assert.equal(adminDetail.standardJobCode, draft.standardJobCode);
    assert.equal(adminDetail.standardJobName, draft.standardJobName);

    const list = assertSuccess<PageResponse<JobPostingDto>>(
      await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
        baseUrl,
        `/api/v1/miniapp/jobs?keyword=${encodeURIComponent(uniqueTitle)}&city=${encodeURIComponent('杭州市')}`,
      ),
    );
    assert.equal(list.pagination.totalItems, 1);
    assert.equal(list.items.length, 1);
    const listed = list.items[0];
    assert.equal(listed?.jobId, published.jobId);
    assert.equal(listed?.title, uniqueTitle);
    assert.equal('standardJobCode' in (listed ?? {}), false);
    assert.equal(listed?.status, JobStatus.Published);
    assert.equal(listed?.salaryMode, 'range');
    assert.deepEqual(listed?.salaryRange, { min: 6100, max: 8800, months: 13 });
    assert.equal(listed?.city, '杭州市');
    assert.equal(listed?.address, 'HTTP 合同路 7 号');
    assert.equal(listed?.experienceRequirement, '1-3年');
    assert.equal(listed?.educationRequirement, '大专');
    assert.deepEqual(listed?.benefits, ['五险一金', '年度体检']);
    assert.equal(listed?.workTime, '周一至周五 09:30-18:30');
    assert.equal(listed?.companyDescription ?? null, null);
    assert.equal(typeof listed?.publishedAt, 'string');

    const detail = assertSuccess<JobPostingDto>(
      await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
        baseUrl,
        `/api/v1/miniapp/jobs/${published.jobId}`,
      ),
    );
    assert.equal(detail.jobId, listed?.jobId);
    assert.equal(detail.title, uniqueTitle);
    assert.equal('standardJobCode' in detail, false);
    assert.equal(detail.status, JobStatus.Published);
    assert.equal(detail.headcount, 2);
    assert.equal(detail.city, '杭州市');
    assert.equal(detail.province, '浙江省');
    assert.equal(detail.district, '西湖区');
    assert.equal(detail.address, 'HTTP 合同路 7 号');
    assert.equal(detail.experienceRequirement, '1-3年');
    assert.equal(detail.educationRequirement, '大专');
    assert.deepEqual(detail.tags, ['HTTP合同']);
    assert.deepEqual(detail.accessibilityTags, ['可远程']);
    assert.deepEqual(detail.benefits, ['五险一金', '年度体检']);
    assert.equal(detail.workTime, '周一至周五 09:30-18:30');
    assert.equal(detail.description, '用于锁定企业发布到小程序公开列表和详情的 HTTP 合同。');
    assert.equal(detail.companyDescription ?? null, null);
    assert.equal(typeof detail.publishedAt, 'string');
    assert.equal(typeof detail.updatedAt, 'string');
    assert.equal('auditTaskId' in detail, false);
    assert.equal('rejectReason' in detail, false);

    const emptyList = assertSuccess<PageResponse<JobPostingDto>>(
      await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
        baseUrl,
        `/api/v1/miniapp/jobs?keyword=${encodeURIComponent(`${uniqueTitle}-missing`)}`,
      ),
    );
    assert.equal(emptyList.items.length, 0);
    assert.equal(emptyList.pagination.totalItems, 0);

  const invalidPage = await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
    baseUrl,
    `/api/v1/miniapp/jobs?keyword=${encodeURIComponent(uniqueTitle)}&page=0&pageSize=20`,
  );
  assert.equal(invalidPage.status, 400);
  assert.notEqual(invalidPage.body.success, true);
  assert.equal(JSON.stringify(invalidPage.body).includes('公开职位分页参数 page 不合法'), true);

  const invalidEnterprisePage = await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
    baseUrl,
    '/api/v1/enterprise/jobs?page=0&pageSize=20',
    {
      headers: companyHeaders,
    },
  );
  assert.equal(invalidEnterprisePage.status, 400);
  assert.notEqual(invalidEnterprisePage.body.success, true);
  assert.equal(JSON.stringify(invalidEnterprisePage.body).includes('职位分页参数 page 不合法'), true);

  const invalidEnterpriseStatus = await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
    baseUrl,
    '/api/v1/enterprise/jobs?page=1&pageSize=20&status=not-a-real-status',
    {
      headers: companyHeaders,
    },
  );
  assert.equal(invalidEnterpriseStatus.status, 400);
  assert.notEqual(invalidEnterpriseStatus.body.success, true);
  assert.equal(JSON.stringify(invalidEnterpriseStatus.body).includes('职位状态无效'), true);

  const missingEnterpriseDraft = await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
    baseUrl,
    '/api/v1/enterprise/jobs/drafts',
    {
      method: 'POST',
      headers: companyHeaders,
      body: JSON.stringify({
        ...createJobPayload(uniqueTitle),
        title: '   ',
      }),
    },
  );
  assert.equal(missingEnterpriseDraft.status, 400);
  assert.notEqual(missingEnterpriseDraft.body.success, true);
  assert.equal(JSON.stringify(missingEnterpriseDraft.body).includes('职位标题必填'), true);

  const missingEnterpriseJobIdSubmit = await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
    baseUrl,
    '/api/v1/enterprise/jobs/%20%20%20/submit',
    {
      method: 'POST',
      headers: enterpriseActionHeaders,
    },
  );
  assert.equal(missingEnterpriseJobIdSubmit.status, 400);
  assert.notEqual(missingEnterpriseJobIdSubmit.body.success, true);
  assert.equal(JSON.stringify(missingEnterpriseJobIdSubmit.body).includes('职位标识不能为空'), true);

  const missingEnterpriseJobIdPublish = await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
    baseUrl,
    '/api/v1/enterprise/jobs/%20%20%20/publish',
    {
      method: 'POST',
      headers: enterpriseActionHeaders,
    },
  );
  assert.equal(missingEnterpriseJobIdPublish.status, 400);
  assert.notEqual(missingEnterpriseJobIdPublish.body.success, true);
  assert.equal(JSON.stringify(missingEnterpriseJobIdPublish.body).includes('职位标识不能为空'), true);

  const missingEnterpriseJobIdOffline = await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
    baseUrl,
    '/api/v1/enterprise/jobs/%20%20%20/offline',
    {
      method: 'POST',
      headers: enterpriseActionHeaders,
    },
  );
  assert.equal(missingEnterpriseJobIdOffline.status, 400);
  assert.notEqual(missingEnterpriseJobIdOffline.body.success, true);
  assert.equal(JSON.stringify(missingEnterpriseJobIdOffline.body).includes('职位标识不能为空'), true);

  const invalidExperienceRequirement = await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
    baseUrl,
    `/api/v1/miniapp/jobs?keyword=${encodeURIComponent(uniqueTitle)}&experienceRequirement=${encodeURIComponent('火箭队长')}`,
  );
  assert.equal(invalidExperienceRequirement.status, 400);
  assert.notEqual(invalidExperienceRequirement.body.success, true);
  assert.equal(JSON.stringify(invalidExperienceRequirement.body).includes('公开职位经验要求无效'), true);

  const invalidEducationRequirement = await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
    baseUrl,
    `/api/v1/miniapp/jobs?keyword=${encodeURIComponent(uniqueTitle)}&educationRequirement=${encodeURIComponent('银河博士后')}`,
  );
  assert.equal(invalidEducationRequirement.status, 400);
  assert.notEqual(invalidEducationRequirement.body.success, true);
  assert.equal(JSON.stringify(invalidEducationRequirement.body).includes('公开职位学历要求无效'), true);

  const missingDetail = await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
    baseUrl,
    '/api/v1/miniapp/jobs/job-http-contract-missing',
  );
  assert.equal(missingDetail.status, 404);
  assert.notEqual(missingDetail.body.success, true);
  assert.equal(JSON.stringify(missingDetail.body).includes('职位不存在'), true);

  await runRejectedEditResubmitHttpContract(baseUrl);
  } finally {
    await app.close();
  }
}

void runEnterpriseToMiniappPublicJobHttpContract().then(() => {
  console.log('job posting public HTTP contract passed');
});
