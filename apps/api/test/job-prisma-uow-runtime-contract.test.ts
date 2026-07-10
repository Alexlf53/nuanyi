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
  error?: {
    message?: string;
  } | string;
  message?: string;
  statusCode?: number;
}

interface JobPostingDto {
  jobId: string;
  auditTaskId?: string;
  title: string;
  status: string;
}

interface PageResponse<T> {
  items: T[];
  pagination: {
    totalItems: number;
  };
}

interface JobPostingLogsDto {
  logs: Array<{
    operation: string;
    remark: string | null;
  }>;
}

const DATABASE_URL = process.env.DATABASE_URL?.trim();
const companyHeaders = {
  'content-type': 'application/json',
  'x-enterprise-session-company-id': 'company-job-prisma-uow',
  'x-enterprise-session-account-id': 'enterprise-job-prisma-uow',
  'x-enterprise-session-company-name': encodeURIComponent('职位 Prisma UOW 企业'),
  'x-enterprise-session-company-auth-status': 'approved',
};
const enterpriseActionHeaders = {
  'x-enterprise-session-company-id': companyHeaders['x-enterprise-session-company-id'],
  'x-enterprise-session-account-id': companyHeaders['x-enterprise-session-account-id'],
};
const adminHeaders = {
  'content-type': 'application/json',
  'x-admin-session-account-id': 'admin-job-prisma-uow',
};

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required for job Prisma UOW runtime contract');

  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  process.env.NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION = '0';
  process.env.NUNYI_API_PERSISTENCE_MODE = 'prisma';
  process.env.NUNYI_API_JOB_POSTING_RUNTIME_PROVIDER = 'memory';

  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  return { app, baseUrl: await app.getUrl() };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  const body = await response.json() as T;

  return { status: response.status, body };
}

function assertSuccess<T>({ status, body }: { status: number; body: ApiSuccess<T> | ApiFailure }): T {
  assert.equal(status >= 200 && status < 300, true, `expected 2xx response, got ${status}: ${JSON.stringify(body)}`);
  assert.equal(body.success, true);

  return (body as ApiSuccess<T>).data;
}

function createJobPayload(title: string) {
  return {
    title,
    salaryMode: 'range',
    salaryRange: {
      min: 6200,
      max: 8600,
      months: 13,
    },
    headcount: 1,
    experienceRequirement: '1-3年',
    educationRequirement: '大专',
    tags: ['Prisma UOW'],
    accessibilityTags: ['可远程'],
    description: '用于验证职位正常 API 写入 Prisma UOW 后重启仍可读。',
    workTime: '周一至周五 09:30-18:30',
    benefits: ['五险一金'],
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
    address: 'Prisma UOW 路 7 号',
    latitude: 30.223344,
    longitude: 120.223344,
  };
}

async function createReviewedPublishedJob(baseUrl: string, title: string) {
  const draft = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      '/api/v1/enterprise/jobs/drafts',
      {
        method: 'POST',
        headers: companyHeaders,
        body: JSON.stringify(createJobPayload(title)),
      },
    ),
  );
  assert.equal(draft.status, JobStatus.Draft);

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
  assert.ok(pending.auditTaskId);

  const approved = assertSuccess<JobPostingDto>(
    await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
      baseUrl,
      `/api/v1/admin/job-posting-audit-tasks/${pending.auditTaskId}/reviews`,
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({
          result: 'approved',
          reviewerId: adminHeaders['x-admin-session-account-id'],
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
  assert.equal(published.status, JobStatus.Published);

  return published;
}

async function main() {
  const title = `职位 Prisma UOW ${Date.now()}`;
  let firstApp = await createApp();
  const published = await createReviewedPublishedJob(firstApp.baseUrl, title);
  await firstApp.app.close();

  firstApp = await createApp();
  try {
    const detail = assertSuccess<JobPostingDto>(
      await requestJson<ApiSuccess<JobPostingDto> | ApiFailure>(
        firstApp.baseUrl,
        `/api/v1/miniapp/jobs/${published.jobId}`,
      ),
    );
    assert.equal(detail.title, title);
    assert.equal(detail.status, JobStatus.Published);

    const publicList = assertSuccess<PageResponse<JobPostingDto>>(
      await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
        firstApp.baseUrl,
        `/api/v1/miniapp/jobs?keyword=${encodeURIComponent(title)}&page=1&pageSize=20`,
      ),
    );
    assert.equal(publicList.items.some((item) => item.jobId === published.jobId), true);

    const auditLogs = assertSuccess<JobPostingLogsDto>(
      await requestJson<ApiSuccess<JobPostingLogsDto> | ApiFailure>(
        firstApp.baseUrl,
        `/api/v1/admin/job-posting-audit-tasks/${published.auditTaskId}/logs?page=1&pageSize=20`,
      ),
    );
    assert.deepEqual(
      auditLogs.logs.map((item) => item.operation),
      ['企业提交职位审核', '平台审核通过', '企业上架职位'],
    );
  } finally {
    await firstApp.app.close();
  }
}

void main().then(() => {
  console.log('job Prisma UOW runtime contract passed');
});
