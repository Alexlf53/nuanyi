import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { JobStatus } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';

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
  assert.equal('rejectReason' in detail, false);
}

async function runEnterpriseToMiniappPublicJobHttpContract() {
  const { app, baseUrl } = await createHttpContractApp();

  try {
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
    assert.equal(adminApprovedAuditTasks.items.some((item) => item.jobId === published.jobId), true);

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
