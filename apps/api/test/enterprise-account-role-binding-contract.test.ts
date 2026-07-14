import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { EnterpriseRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';

const DATABASE_URL = process.env.DATABASE_URL?.trim();

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiErrorBody {
  success?: false;
  error?: {
    code?: string;
    message?: string | string[];
  } | string;
  message?: string | string[];
  statusCode?: number;
}

interface EnterpriseAccountRoleDto {
  roleId: string;
  roleName: string;
  roleStatus: 'active' | 'disabled';
  protected: boolean;
  scopeLabel: string;
}

interface EnterpriseAccountDto {
  accountId: string;
  phone: string;
  roles: EnterpriseAccountRoleDto[];
  roleName: string;
}

async function createApp(mode: 'header' | 'real'): Promise<{ app: INestApplication; baseUrl: string }> {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = mode;
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl() };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

function adminHeaders(companyId: string): Record<string, string> {
  return {
    'content-type': 'application/json',
    'x-enterprise-session-company-id': companyId,
    'x-enterprise-session-account-id': `enterprise-admin-${companyId}`,
    'x-enterprise-session-role-code': EnterpriseRoleCode.Admin,
  };
}

async function main() {
  const companyId = `company-role-bind-${Date.now()}`;
  const phone = `1${String(Date.now()).slice(-10)}`;
  let accountId = '';
  let token = '';

  const bootstrap = await createApp('header');
  try {
    const created = await requestJson<ApiSuccess<{ id: string }>>(
      bootstrap.baseUrl,
      '/api/v1/enterprise/accounts',
      {
        method: 'POST',
        headers: adminHeaders(companyId),
        body: JSON.stringify({ name: `${companyId}-员工`, phone, roleCode: EnterpriseRoleCode.Hr }),
      },
    );
    assert.equal(created.status, 201, JSON.stringify(created.body));

    const login = await requestJson<{ token: string; accountId: string }>(
      bootstrap.baseUrl,
      '/api/v1/enterprise/auth/login/password',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ phone, password: '123456' }),
      },
    );
    assert.equal(login.status, 201, JSON.stringify(login.body));
    token = login.body.token;
    accountId = login.body.accountId;

    const listedRoles = await requestJson<ApiSuccess<{ items: EnterpriseAccountRoleDto[] }>>(
      bootstrap.baseUrl,
      `/api/v1/enterprise/accounts/${accountId}/roles`,
      { headers: adminHeaders(companyId) },
    );
    assert.equal(listedRoles.status, 200);
    assert.deepEqual(listedRoles.body.data.items.map((item) => item.roleId), [EnterpriseRoleCode.Hr]);

    const replaced = await requestJson<ApiSuccess<EnterpriseAccountDto>>(
      bootstrap.baseUrl,
      `/api/v1/enterprise/accounts/${accountId}/roles`,
      {
        method: 'PUT',
        headers: adminHeaders(companyId),
        body: JSON.stringify({ roleIds: [EnterpriseRoleCode.Admin] }),
      },
    );
    assert.equal(replaced.status, 200, JSON.stringify(replaced.body));
    assert.deepEqual(replaced.body.data.roles.map((item) => item.roleId), [EnterpriseRoleCode.Admin]);
    assert.equal(replaced.body.data.roleName, '企业管理员');
  } finally {
    await bootstrap.app.close();
  }

  const runtime = await createApp('real');
  try {
    const elevated = await requestJson<ApiSuccess<{ id: string }>>(
      runtime.baseUrl,
      '/api/v1/enterprise/accounts',
      {
        method: 'POST',
        headers: {
          authorization: `Bearer ${token}`,
          'content-type': 'application/json',
          'x-enterprise-session-company-id': companyId,
          'x-enterprise-session-account-id': accountId,
        },
        body: JSON.stringify({ name: '绑定后新增员工', phone: `1${String(Date.now() + 1).slice(-10)}`, roleCode: EnterpriseRoleCode.Hr }),
      },
    );
    assert.equal(elevated.status, 201, JSON.stringify(elevated.body));

    const unbound = await requestJson<ApiSuccess<EnterpriseAccountDto>>(
      runtime.baseUrl,
      `/api/v1/enterprise/accounts/${accountId}/roles`,
      {
        method: 'PUT',
        headers: {
          authorization: `Bearer ${token}`,
          'content-type': 'application/json',
          'x-enterprise-session-company-id': companyId,
          'x-enterprise-session-account-id': accountId,
        },
        body: JSON.stringify({ roleIds: [] }),
      },
    );
    assert.equal(unbound.status, 200, JSON.stringify(unbound.body));
    assert.deepEqual(unbound.body.data.roles, []);
    assert.equal(unbound.body.data.roleName, '');

    const forbidden = await requestJson<ApiErrorBody>(
      runtime.baseUrl,
      '/api/v1/enterprise/accounts',
      {
        method: 'POST',
        headers: {
          authorization: `Bearer ${token}`,
          'content-type': 'application/json',
          'x-enterprise-session-company-id': companyId,
          'x-enterprise-session-account-id': accountId,
        },
        body: JSON.stringify({ name: '解绑后新增员工', phone: `1${String(Date.now() + 2).slice(-10)}`, roleCode: EnterpriseRoleCode.Hr }),
      },
    );
    assert.equal(forbidden.status, 403, JSON.stringify(forbidden.body));
    assert.equal(forbidden.body.error && typeof forbidden.body.error === 'object' ? forbidden.body.error.code : undefined, 'AUTH_PERMISSION_DENIED');

    const listed = await requestJson<ApiSuccess<{ items: EnterpriseAccountDto[] }>>(
      runtime.baseUrl,
      '/api/v1/enterprise/accounts',
      {
        headers: {
          authorization: `Bearer ${token}`,
          'x-enterprise-session-company-id': companyId,
          'x-enterprise-session-account-id': accountId,
        },
      },
    );
    assert.equal(listed.status, 403, JSON.stringify(listed.body));

  } finally {
    await runtime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
  }
}

void main().then(() => {
  console.log('enterprise account role binding contract passed');
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
