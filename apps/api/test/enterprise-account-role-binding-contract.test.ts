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

    const scalarAfterCreate = await bootstrap.prisma.$queryRawUnsafe<Array<{ roleCode: string | null }>>(
      'select "roleCode" from auth_accounts where "id" = $1',
      accountId,
    );
    assert.equal(scalarAfterCreate[0]?.roleCode, null);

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
        body: JSON.stringify({ roleIds: [EnterpriseRoleCode.Hr, EnterpriseRoleCode.Admin] }),
      },
    );
    assert.equal(replaced.status, 200, JSON.stringify(replaced.body));
    assert.deepEqual(
      replaced.body.data.roles.map((item) => item.roleId).sort(),
      [EnterpriseRoleCode.Admin, EnterpriseRoleCode.Hr],
    );
    assert.equal(replaced.body.data.roleName, '企业管理员');

    const relationAfterReplace = await bootstrap.prisma.$queryRawUnsafe<Array<{ roleId: string }>>(
      'select "roleId" from rbac_account_roles where "accountId" = $1 order by "roleId" asc',
      accountId,
    );
    assert.deepEqual(
      relationAfterReplace.map((item) => item.roleId),
      [`enterprise:${EnterpriseRoleCode.Admin}`, `enterprise:${EnterpriseRoleCode.Hr}`],
    );
    const scalarAfterReplace = await bootstrap.prisma.$queryRawUnsafe<Array<{ roleCode: string | null }>>(
      'select "roleCode" from auth_accounts where "id" = $1',
      accountId,
    );
    assert.equal(scalarAfterReplace[0]?.roleCode, null);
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

    const removeAdmin = await requestJson<ApiSuccess<EnterpriseAccountDto>>(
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
        body: JSON.stringify({ roleIds: [EnterpriseRoleCode.Hr] }),
      },
    );
    assert.equal(removeAdmin.status, 200, JSON.stringify(removeAdmin.body));
    assert.deepEqual(removeAdmin.body.data.roles.map((item) => item.roleId), [EnterpriseRoleCode.Hr]);
    assert.equal(removeAdmin.body.data.roleName, '招聘专员');

    const relationAfterRemoveAdmin = await runtime.prisma.$queryRawUnsafe<Array<{ roleId: string }>>(
      'select "roleId" from rbac_account_roles where "accountId" = $1 order by "roleId" asc',
      accountId,
    );
    assert.deepEqual(relationAfterRemoveAdmin.map((item) => item.roleId), [`enterprise:${EnterpriseRoleCode.Hr}`]);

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

  } finally {
    await runtime.app.close();
  }

  const adminRuntime = await createApp('header');
  try {
    const unbound = await requestJson<ApiSuccess<EnterpriseAccountDto>>(
      adminRuntime.baseUrl,
      `/api/v1/enterprise/accounts/${accountId}/roles`,
      {
        method: 'PUT',
        headers: adminHeaders(companyId),
        body: JSON.stringify({ roleIds: [] }),
      },
    );
    assert.equal(unbound.status, 200, JSON.stringify(unbound.body));
    assert.deepEqual(unbound.body.data.roles, []);
    assert.equal(unbound.body.data.roleName, '');

    const relationAfterUnbind = await adminRuntime.prisma.$queryRawUnsafe<Array<{ count: bigint | number }>>(
      'select count(*)::bigint as count from rbac_account_roles where "accountId" = $1',
      accountId,
    );
    assert.equal(Number(relationAfterUnbind[0]?.count ?? 0), 0);
  } finally {
    await adminRuntime.app.close();
  }

  const runtimeAfterUnbind = await createApp('real');
  try {
    const stillForbidden = await requestJson<ApiErrorBody>(
      runtimeAfterUnbind.baseUrl,
      '/api/v1/enterprise/accounts',
      {
        method: 'POST',
        headers: {
          authorization: `Bearer ${token}`,
          'content-type': 'application/json',
          'x-enterprise-session-company-id': companyId,
          'x-enterprise-session-account-id': accountId,
        },
        body: JSON.stringify({ name: '全部解绑后新增员工', phone: `1${String(Date.now() + 3).slice(-10)}`, roleCode: EnterpriseRoleCode.Hr }),
      },
    );
    assert.equal(stillForbidden.status, 403, JSON.stringify(stillForbidden.body));
    assert.equal(stillForbidden.body.error && typeof stillForbidden.body.error === 'object' ? stillForbidden.body.error.code : undefined, 'AUTH_PERMISSION_DENIED');
  } finally {
    await runtimeAfterUnbind.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
  }
}

void main().then(() => {
  console.log('enterprise account role binding contract passed');
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
