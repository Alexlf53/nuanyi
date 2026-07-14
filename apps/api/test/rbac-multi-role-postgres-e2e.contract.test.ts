import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { EnterpriseRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const DATABASE_URL = process.env.DATABASE_URL?.trim();

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiError {
  success?: false;
  error?: {
    code?: string;
    message?: string | string[];
  };
  message?: string | string[];
  statusCode?: number;
}

async function createApp(mode: 'header' | 'real'): Promise<{ app: INestApplication; baseUrl: string; prisma: PrismaService }> {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = mode;
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function main() {
  const companyId = `rbac-pg-e2e-${Date.now()}`;
  const phone = `1${String(Date.now()).slice(-10)}`;
  const createHeaders = {
    'content-type': 'application/json',
    'x-enterprise-session-company-id': companyId,
    'x-enterprise-session-account-id': 'rbac-pg-e2e-admin',
    'x-enterprise-session-role-code': EnterpriseRoleCode.Admin,
  };

  let token = '';
  let accountId = '';
  let bootstrap = await createApp('header');

  try {
    const created = await requestJson<ApiSuccess<{ id: string }>>(bootstrap.baseUrl, '/api/v1/enterprise/accounts', {
      method: 'POST',
      headers: createHeaders,
      body: JSON.stringify({ name: 'RBAC E2E 管理员', phone, roleCode: EnterpriseRoleCode.Admin }),
    });
    assert.equal(created.status, 201, JSON.stringify(created.body));
    accountId = created.body.data.id;

    const bindingRows = await bootstrap.prisma.$queryRawUnsafe<Array<{ count: bigint | number }>>(
      'select count(*)::bigint as count from rbac_account_roles where "accountId" = $1',
      accountId,
    );
    assert.equal(Number(bindingRows[0]?.count ?? 0), 1);

    const login = await requestJson<{ token: string }>(bootstrap.baseUrl, '/api/v1/enterprise/auth/login/password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone, password: '123456' }),
    });
    assert.equal(login.status, 201, JSON.stringify(login.body));
    token = login.body.token;
  } finally {
    await bootstrap.app.close();
  }

  const runtime = await createApp('real');

  try {
    const allowed = await requestJson<ApiSuccess<unknown>>(runtime.baseUrl, '/api/v1/enterprise/workbench/summary', {
      headers: {
        authorization: `Bearer ${token}`,
        'x-enterprise-session-company-id': companyId,
        'x-enterprise-session-account-id': accountId,
      },
    });
    assert.equal(allowed.status, 200, JSON.stringify(allowed.body));

    await runtime.prisma.$executeRawUnsafe('delete from rbac_account_roles where "accountId" = $1', accountId);

    const forbidden = await requestJson<ApiError>(runtime.baseUrl, '/api/v1/enterprise/workbench/summary', {
      headers: {
        authorization: `Bearer ${token}`,
        'x-enterprise-session-company-id': companyId,
        'x-enterprise-session-account-id': accountId,
      },
    });
    assert.equal(forbidden.status, 403, JSON.stringify(forbidden.body));
    assert.equal(forbidden.body.error?.code, 'AUTH_PERMISSION_DENIED');
  } finally {
    await runtime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
  }
}

void main().then(() => {
  console.log('rbac multi-role postgres e2e contract passed');
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
