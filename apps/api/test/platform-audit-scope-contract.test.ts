import 'reflect-metadata';

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { PlatformRoleCode } from '@nuanyi/shared-kernel';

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

interface DisabilityAuditListItem {
  auditTaskId: string;
  reviewerId: string | null;
}

const dataScopePolicySource = readFileSync(
  resolve(import.meta.dirname, '../src/modules/foundation/auth/data-scope-policy.ts'),
  'utf8',
);
const adminSessionSource = readFileSync(
  resolve(import.meta.dirname, '../src/modules/foundation/auth/admin-session.service.ts'),
  'utf8',
);

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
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

function adminHeaders(accountId: string): Record<string, string> {
  return {
    'content-type': 'application/json',
    'x-admin-session-account-id': accountId,
    'x-admin-session-role-code': PlatformRoleCode.PlatformAdmin,
  };
}

export async function runPlatformAuditScopeContract() {
  assert.equal(dataScopePolicySource.includes('assertPlatformReviewerScope'), true);
  assert.equal(adminSessionSource.includes('assertPlatformReviewerScope(session, requestedReviewerId);'), true);

  const { app, baseUrl } = await createApp();

  try {
    const ownList = await requestJson<ApiSuccess<{ items: DisabilityAuditListItem[] }>>(
      baseUrl,
      '/api/v1/admin/disability-certification-audit-tasks?page=1&pageSize=20',
      { headers: adminHeaders('admin-demo-1') },
    );
    assert.equal(ownList.status, 200);
    assert.equal(
      ownList.body.data.items.some((item) => item.auditTaskId === 'disability-certification-audit-2'),
      true,
    );

    const otherReviewerList = await requestJson<ApiSuccess<{ items: DisabilityAuditListItem[] }>>(
      baseUrl,
      '/api/v1/admin/disability-certification-audit-tasks?page=1&pageSize=20',
      { headers: adminHeaders('admin-other-reviewer') },
    );
    assert.equal(otherReviewerList.status, 200);
    assert.equal(
      otherReviewerList.body.data.items.some((item) => item.auditTaskId === 'disability-certification-audit-2'),
      false,
    );

    const unassignedDetail = await requestJson<ApiSuccess<{ auditTaskId: string; reviewerId: string | null }>>(
      baseUrl,
      '/api/v1/admin/disability-certification-audit-tasks/disability-certification-audit-1',
      { headers: adminHeaders('admin-other-reviewer') },
    );
    assert.equal(unassignedDetail.status, 200);
    assert.equal(unassignedDetail.body.data.auditTaskId, 'disability-certification-audit-1');
    assert.equal(unassignedDetail.body.data.reviewerId, null);

    const otherReviewerDetail = await requestJson<ApiErrorBody>(
      baseUrl,
      '/api/v1/admin/disability-certification-audit-tasks/disability-certification-audit-2',
      { headers: adminHeaders('admin-other-reviewer') },
    );
    assert.equal(otherReviewerDetail.status, 403);
    assert.deepEqual(otherReviewerDetail.body, {
      success: false,
      error: {
        code: 'AUTH_DATA_SCOPE_DENIED',
        message: '无权操作当前数据',
      },
    });

    const reviewerWriteMismatch = await requestJson<ApiErrorBody>(
      baseUrl,
      '/api/v1/admin/disability-certification-audit-tasks/disability-certification-audit-1/reviews',
      {
        method: 'POST',
        headers: adminHeaders('admin-auditor-4'),
        body: JSON.stringify({ result: 'approved', reviewerId: 'other-admin' }),
      },
    );
    assert.equal(reviewerWriteMismatch.status, 403);
    assert.deepEqual(reviewerWriteMismatch.body, {
      success: false,
      error: {
        code: 'AUTH_REVIEWER_SCOPE_MISMATCH',
        message: '审核人只能使用当前平台账号',
      },
    });
  } finally {
    await app.close();
  }
}

if (process.argv[1]?.endsWith('platform-audit-scope-contract.test.ts')) {
  void runPlatformAuditScopeContract().then(() => {
    console.log('platform audit scope contract passed');
  }).catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
