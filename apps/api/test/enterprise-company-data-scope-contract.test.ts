import 'reflect-metadata';

import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';

interface ApiErrorBody {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface EnterpriseJobDto {
  jobId: string;
  companyId: string;
  title: string;
}

const dataScopePolicySource = readFileSync(
  resolve(import.meta.dirname, '../src/modules/foundation/auth/data-scope-policy.ts'),
  'utf8',
);
const enterpriseJobsSource = readFileSync(
  resolve(import.meta.dirname, '../src/modules/apps/enterprise/jobs/job-posting.application-service.ts'),
  'utf8',
);

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'header';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  process.env.NUNYI_API_JOB_POSTING_STORE_FILE = join(
    mkdtempSync(join(tmpdir(), 'nuanyi-enterprise-company-scope-')),
    'job-posting-store.json',
  );
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  return { app, baseUrl: await app.getUrl() };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);

  return {
    status: response.status,
    body: await response.json() as T,
  };
}

async function createDraft(baseUrl: string, companyId: string, accountId: string, title: string) {
  return requestJson<ApiSuccess<EnterpriseJobDto>>(baseUrl, '/api/v1/enterprise/jobs/drafts', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-enterprise-session-company-id': companyId,
      'x-enterprise-session-account-id': accountId,
      'x-enterprise-session-company-auth-status': 'approved',
    },
    body: JSON.stringify({
      title,
      salaryMode: 'range',
      salaryRange: { min: 5000, max: 8000, months: 12 },
      headcount: 1,
      experienceRequirement: '不限',
      educationRequirement: '不限',
      description: `${title} 描述`,
      province: '浙江省',
      city: '杭州市',
      address: `${title} 地址`,
    }),
  });
}

export async function runEnterpriseCompanyDataScopeContract() {
  assert.equal(dataScopePolicySource.includes('assertEnterpriseCompanyScope'), true);
  assert.equal(enterpriseJobsSource.includes('assertEnterpriseCompanyScope'), true);

  const { app, baseUrl } = await createApp();

  try {
    const draftA = await createDraft(baseUrl, 'company-scope-a', 'enterprise-admin-a', '企业范围职位 A');
    const draftB = await createDraft(baseUrl, 'company-scope-b', 'enterprise-admin-b', '企业范围职位 B');

    assert.equal(draftA.status, 201);
    assert.equal(draftB.status, 201);

    const listA = await requestJson<ApiSuccess<{ items: EnterpriseJobDto[] }>>(
      baseUrl,
      '/api/v1/enterprise/jobs?page=1&pageSize=20',
      {
        headers: {
          'x-enterprise-session-company-id': 'company-scope-a',
          'x-enterprise-session-account-id': 'enterprise-admin-a',
        },
      },
    );
    assert.equal(listA.status, 200);
    assert.deepEqual(
      listA.body.data.items.map((item) => item.companyId),
      ['company-scope-a'],
    );
    assert.deepEqual(
      listA.body.data.items.map((item) => item.jobId),
      [draftA.body.data.jobId],
    );

    const crossCompanyDetail = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/enterprise/jobs/${draftA.body.data.jobId}`,
      {
        headers: {
          'x-enterprise-session-company-id': 'company-scope-b',
          'x-enterprise-session-account-id': 'enterprise-admin-b',
        },
      },
    );
    assert.equal(crossCompanyDetail.status, 403);
    assert.deepEqual(crossCompanyDetail.body, {
      success: false,
      error: { code: 'AUTH_DATA_SCOPE_DENIED', message: '无权操作当前数据' },
    });

    const crossCompanySubmit = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/enterprise/jobs/${draftA.body.data.jobId}/submit`,
      {
        method: 'POST',
        headers: {
          'x-enterprise-session-company-id': 'company-scope-b',
          'x-enterprise-session-account-id': 'enterprise-admin-b',
        },
      },
    );
    assert.equal(crossCompanySubmit.status, 403);
    assert.deepEqual(crossCompanySubmit.body, {
      success: false,
      error: { code: 'AUTH_DATA_SCOPE_DENIED', message: '无权操作当前数据' },
    });
  } finally {
    await app.close();
  }
}

if (process.argv[1]?.endsWith('enterprise-company-data-scope-contract.test.ts')) {
  void runEnterpriseCompanyDataScopeContract().then(() => {
    console.log('enterprise company data scope contract passed');
  }).catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
