import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { EnterpriseRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';

interface ApiErrorBody {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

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

export async function runEnterpriseCandidateDataScopeHttpContract() {
  const { app, baseUrl } = await createApp();

  try {
    const crossCompanyDetail = await requestJson<ApiErrorBody>(
      baseUrl,
      '/api/v1/enterprise/candidates/user-demo-1',
      {
        headers: {
          'x-enterprise-session-company-id': 'company-other',
          'x-enterprise-session-account-id': 'enterprise-account-2',
          'x-enterprise-session-role-code': EnterpriseRoleCode.EnterpriseAdmin,
        },
      },
    );
    assert.equal(crossCompanyDetail.status, 403);
    assert.deepEqual(crossCompanyDetail.body, {
      success: false,
      error: { code: 'AUTH_DATA_SCOPE_DENIED', message: '无权操作当前数据' },
    });

    const missingDetail = await requestJson<ApiErrorBody>(
      baseUrl,
      '/api/v1/enterprise/candidates/missing-candidate',
      {
        headers: {
          'x-enterprise-session-company-id': 'company-demo-1',
          'x-enterprise-session-account-id': 'enterprise-account-1',
          'x-enterprise-session-role-code': EnterpriseRoleCode.EnterpriseAdmin,
        },
      },
    );
    assert.equal(missingDetail.status, 404);
  } finally {
    await app.close();
  }
}

if (process.argv[1]?.endsWith('enterprise-candidate-data-scope-http-contract.test.ts')) {
  void runEnterpriseCandidateDataScopeHttpContract().then(() => {
    console.log('enterprise candidate data scope http contract passed');
  }).catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
