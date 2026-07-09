import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';

interface ApiFailure {
  success?: false;
  message?: string;
  error?: string;
  statusCode?: number;
}

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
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

async function main() {
  const { app, baseUrl } = await createApp();

  try {
    const list = await requestJson<{
      success?: true;
      data?: {
        items?: Array<{ auditTaskId: string }>;
      };
    }>(
      baseUrl,
      '/api/v1/admin/audit-tasks?auditType=company_onboarding&page=1&pageSize=20',
      {
        headers: {
          'x-admin-session-account-id': 'admin-http-contract-reviewer',
        },
      },
    );
    const auditTaskId = list.body.data?.items?.[0]?.auditTaskId;
    assert.equal(typeof auditTaskId, 'string');

    const invalidAuditType = await requestJson<ApiFailure>(
      baseUrl,
      '/api/v1/admin/audit-tasks?auditType=not-a-real-audit-type&page=1&pageSize=20',
      {
        headers: {
          'x-admin-session-account-id': 'admin-http-contract-reviewer',
        },
      },
    );

    assert.equal(invalidAuditType.status, 400);
    assert.notEqual(invalidAuditType.body.success, true);
    assert.equal(JSON.stringify(invalidAuditType.body).includes('企业入驻审核类型无效'), true);

    const invalidPage = await requestJson<ApiFailure>(
      baseUrl,
      '/api/v1/admin/audit-tasks?auditType=company_onboarding&page=0&pageSize=20',
      {
        headers: {
          'x-admin-session-account-id': 'admin-http-contract-reviewer',
        },
      },
    );

    assert.equal(invalidPage.status, 400);
    assert.notEqual(invalidPage.body.success, true);
    assert.equal(JSON.stringify(invalidPage.body).includes('企业入驻审核分页参数 page 不合法'), true);

    const invalidLogsPage = await requestJson<ApiFailure>(
      baseUrl,
      `/api/v1/admin/audit-tasks/${auditTaskId}/logs?page=0&pageSize=10`,
      {
        headers: {
          'x-admin-session-account-id': 'admin-http-contract-reviewer',
        },
      },
    );

    assert.equal(invalidLogsPage.status, 400);
    assert.notEqual(invalidLogsPage.body.success, true);
    assert.equal(JSON.stringify(invalidLogsPage.body).includes('企业入驻审核分页参数 page 不合法'), true);

    const invalidLogsPageSize = await requestJson<ApiFailure>(
      baseUrl,
      `/api/v1/admin/audit-tasks/${auditTaskId}/logs?page=1&pageSize=0`,
      {
        headers: {
          'x-admin-session-account-id': 'admin-http-contract-reviewer',
        },
      },
    );

    assert.equal(invalidLogsPageSize.status, 400);
    assert.notEqual(invalidLogsPageSize.body.success, true);
    assert.equal(JSON.stringify(invalidLogsPageSize.body).includes('企业入驻审核分页参数 pageSize 不合法'), true);
  } finally {
    await app.close();
  }
}

void main().then(() => {
  console.log('company onboarding http error contract passed');
});
