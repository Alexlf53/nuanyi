import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { EnterpriseRoleCode, PlatformRoleCode } from '@nuanyi/shared-kernel';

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

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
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

export async function runRbacRuntimeScopeHttpContract() {
  const { app, baseUrl } = await createApp();

  try {
    const reviewerDenied = await requestJson<ApiErrorBody>(
      baseUrl,
      '/api/v1/admin/job-posting-audit-tasks/audit-missing/reviews',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-admin-session-account-id': 'service-staff-runtime-1',
          'x-admin-session-role-code': PlatformRoleCode.ServiceStaff,
        },
        body: JSON.stringify({ result: 'approved', reviewerId: 'service-staff-runtime-1' }),
      },
    );
    assert.equal(reviewerDenied.status, 403);
    assert.deepEqual(reviewerDenied.body, {
      success: false,
      error: { code: 'AUTH_PERMISSION_DENIED', message: '没有操作权限' },
    });

    const enterpriseHrDenied = await requestJson<ApiErrorBody>(
      baseUrl,
      '/api/v1/enterprise/jobs/drafts',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-enterprise-session-company-id': 'company-rbac-runtime-a',
          'x-enterprise-session-account-id': 'enterprise-hr-runtime-1',
          'x-enterprise-session-role-code': EnterpriseRoleCode.Readonly,
        },
        body: JSON.stringify({ title: '不会进入业务层' }),
      },
    );
    assert.equal(enterpriseHrDenied.status, 403);
    assert.deepEqual(enterpriseHrDenied.body, {
      success: false,
      error: { code: 'AUTH_PERMISSION_DENIED', message: '没有操作权限' },
    });

    const draft = await requestJson<ApiSuccess<{ jobId: string }>>(
      baseUrl,
      '/api/v1/enterprise/jobs/drafts',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-enterprise-session-company-id': 'company-rbac-runtime-a',
          'x-enterprise-session-account-id': 'enterprise-admin-runtime-1',
          'x-enterprise-session-company-auth-status': 'approved',
        },
        body: JSON.stringify({
          title: '范围校验职位',
          salaryMode: 'range',
          salaryRange: { min: 5000, max: 8000, months: 12 },
          headcount: 1,
          experienceRequirement: '不限',
          educationRequirement: '不限',
          description: '用于验证企业数据范围。',
          province: '浙江省',
          city: '杭州市',
          address: '范围校验路 1 号',
        }),
      },
    );
    assert.equal(draft.status, 201);

    const crossCompany = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/enterprise/jobs/${draft.body.data.jobId}`,
      {
        headers: {
          'x-enterprise-session-company-id': 'company-rbac-runtime-b',
          'x-enterprise-session-account-id': 'enterprise-admin-runtime-2',
        },
      },
    );
    assert.equal(crossCompany.status, 403);
    assert.deepEqual(crossCompany.body, {
      success: false,
      error: { code: 'AUTH_DATA_SCOPE_DENIED', message: '无权操作当前数据' },
    });

    const missingCandidateSession = await requestJson<ApiErrorBody>(
      baseUrl,
      '/api/v1/miniapp/applications',
    );
    assert.equal(missingCandidateSession.status, 401);
    assert.deepEqual(missingCandidateSession.body, {
      success: false,
      error: { code: 'AUTH_REQUEST_CONTEXT_REQUIRED', message: '登录状态已失效' },
    });

    const candidateList = await requestJson<ApiSuccess<{ items: unknown[] }>>(
      baseUrl,
      '/api/v1/miniapp/applications',
      { headers: { 'x-miniapp-session-user-id': 'candidate-runtime-1' } },
    );
    assert.equal(candidateList.status, 200);
    assert.equal(candidateList.body.success, true);
  } finally {
    await app.close();
  }
}

if (process.argv[1]?.endsWith('rbac-runtime-scope-http-contract.test.ts')) {
  void runRbacRuntimeScopeHttpContract().then(() => {
    console.log('rbac runtime scope http contract passed');
  }).catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
