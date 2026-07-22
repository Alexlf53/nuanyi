import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { EnterprisePermissionCode, EnterpriseRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const DATABASE_URL = process.env.DATABASE_URL?.trim();

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiErrorBody {
  success?: false;
  error?: {
    code?: string | number;
    message?: string | string[];
  } | string;
  message?: string | string[];
  statusCode?: number;
}

interface EnterpriseRoleDto {
  roleId: string;
  roleName: string;
  memberCount: number;
  menuScopeLabel: string;
  dataScopeLabel: string;
  statusLabel: string;
  permissionCodes: EnterprisePermissionCode[];
}

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl() };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function enterpriseToken(prisma: PrismaService, baseUrl: string, companyId: string, roleCode: EnterpriseRoleCode) {
  const password = createPasswordHash('123456');
  const account = await prisma.authAccount.create({ data: {
    surface: 'enterprise', accountKey: `enterprise-role-lifecycle-${randomUUID()}`,
    phone: `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`,
    passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active', companyId,
  } });
  const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'enterprise', code: roleCode, companyId: null } });
  await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  const login = await requestJson<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: account.phone, password: '123456' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { accountId: account.id, token: login.body.token };
}

function assertMessageContains(body: ApiErrorBody, expected: string) {
  assert.equal(JSON.stringify(body).includes(expected), true);
}

async function main() {
  const companyId = `enterprise-role-lifecycle-${Date.now()}`;
  const customRoleId = `custom_enterprise_role_${Date.now()}`;
  const boundPhone = `1${String(Date.now()).slice(-10)}`;

  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const { app, baseUrl } = await createApp();
  const prisma = app.get(PrismaService);
  const accountIds: string[] = [];
  try {
    const admin = await enterpriseToken(prisma, baseUrl, companyId, EnterpriseRoleCode.Admin);
    const hr = await enterpriseToken(prisma, baseUrl, companyId, EnterpriseRoleCode.Hr);
    accountIds.push(admin.accountId, hr.accountId);
    const adminHeaders = { 'content-type': 'application/json', authorization: `Bearer ${admin.token}` };
    const hrHeaders = { 'content-type': 'application/json', authorization: `Bearer ${hr.token}` };
    const created = await requestJson<ApiSuccess<EnterpriseRoleDto>>(
      baseUrl,
      '/api/v1/enterprise/roles',
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({
          roleId: customRoleId,
          roleName: '企业自定义角色',
          permissionCodes: [EnterprisePermissionCode.ApplicationView],
        }),
      },
    );
    assert.equal(created.status, 201, JSON.stringify(created.body));
    assert.equal(created.body.data.roleId, customRoleId);
    assert.equal(created.body.data.statusLabel, '启用');

    const forbidden = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/enterprise/roles/${customRoleId}/status`,
      {
        method: 'PATCH',
        headers: hrHeaders,
        body: JSON.stringify({ roleStatus: 'disabled' }),
      },
    );
    assert.equal(forbidden.status, 403, JSON.stringify(forbidden.body));
    assert.equal(
      forbidden.body.error && typeof forbidden.body.error === 'object' ? forbidden.body.error.code : undefined,
      'AUTH_PERMISSION_DENIED',
    );

    const disabled = await requestJson<ApiSuccess<EnterpriseRoleDto>>(
      baseUrl,
      `/api/v1/enterprise/roles/${customRoleId}/status`,
      {
        method: 'PATCH',
        headers: adminHeaders,
        body: JSON.stringify({ roleStatus: 'disabled' }),
      },
    );
    assert.equal(disabled.status, 200, JSON.stringify(disabled.body));
    assert.equal(disabled.body.data.statusLabel, '停用');

    const listed = await requestJson<ApiSuccess<{ items: EnterpriseRoleDto[] }>>(
      baseUrl,
      '/api/v1/enterprise/roles', { headers: adminHeaders },
    );
    assert.equal(listed.status, 200, JSON.stringify(listed.body));
    const disabledRole = listed.body.data.items.find((item) => item.roleId === customRoleId);
    assert.ok(disabledRole);
    assert.equal(disabledRole.statusLabel, '停用');

    const deleteProtected = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/enterprise/roles/${EnterpriseRoleCode.Hr}`,
      {
        method: 'DELETE',
        headers: adminHeaders,
      },
    );
    assert.equal(deleteProtected.status, 409, JSON.stringify(deleteProtected.body));
    assertMessageContains(deleteProtected.body, '受保护角色不允许删除');

    const disableProtected = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/enterprise/roles/${EnterpriseRoleCode.Hr}/status`,
      {
        method: 'PATCH',
        headers: adminHeaders,
        body: JSON.stringify({ roleStatus: 'disabled' }),
      },
    );
    assert.equal(disableProtected.status, 409, JSON.stringify(disableProtected.body));
    assertMessageContains(disableProtected.body, '受保护角色不允许停用');

    const boundRoleId = `${customRoleId}_bound`;
    const createdBoundRole = await requestJson<ApiSuccess<EnterpriseRoleDto>>(
      baseUrl,
      '/api/v1/enterprise/roles',
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({
          roleId: boundRoleId,
          roleName: '已绑定自定义角色',
          permissionCodes: [EnterprisePermissionCode.ApplicationView],
        }),
      },
    );
    assert.equal(createdBoundRole.status, 201, JSON.stringify(createdBoundRole.body));

    const createdAccount = await requestJson<ApiSuccess<{ id: string }>>(
      baseUrl,
      '/api/v1/enterprise/accounts',
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ name: '绑定角色员工', phone: boundPhone, roleCode: EnterpriseRoleCode.Hr }),
      },
    );
    assert.equal(createdAccount.status, 201, JSON.stringify(createdAccount.body));
    const accountId = createdAccount.body.data.id;

    const bindCustomRole = await requestJson<ApiSuccess<unknown>>(
      baseUrl,
      `/api/v1/enterprise/accounts/${accountId}/roles`,
      {
        method: 'PUT',
        headers: adminHeaders,
        body: JSON.stringify({ roleIds: [boundRoleId] }),
      },
    );
    assert.equal(bindCustomRole.status, 200, JSON.stringify(bindCustomRole.body));

    const deleteBound = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/enterprise/roles/${boundRoleId}`,
      {
        method: 'DELETE',
        headers: adminHeaders,
      },
    );
    assert.equal(deleteBound.status, 409, JSON.stringify(deleteBound.body));
    assertMessageContains(deleteBound.body, '已绑定账号的角色不允许删除');

    const invalidStatus = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/enterprise/roles/${customRoleId}/status`,
      {
        method: 'PATCH',
        headers: adminHeaders,
        body: JSON.stringify({ roleStatus: 'archived' }),
      },
    );
    assert.equal(invalidStatus.status, 400, JSON.stringify(invalidStatus.body));
    assertMessageContains(invalidStatus.body, '角色状态无效');

    const deletableRoleId = `${customRoleId}_deletable`;
    const createdDeletable = await requestJson<ApiSuccess<EnterpriseRoleDto>>(
      baseUrl,
      '/api/v1/enterprise/roles',
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({
          roleId: deletableRoleId,
          roleName: '可删除角色',
          permissionCodes: [EnterprisePermissionCode.ApplicationView],
        }),
      },
    );
    assert.equal(createdDeletable.status, 201, JSON.stringify(createdDeletable.body));

    const deleted = await requestJson<ApiSuccess<{ deleted: true }>>(
      baseUrl,
      `/api/v1/enterprise/roles/${deletableRoleId}`,
      {
        method: 'DELETE',
        headers: adminHeaders,
      },
    );
    assert.equal(deleted.status, 200, JSON.stringify(deleted.body));
    assert.deepEqual(deleted.body.data, { deleted: true });
  } finally {
    await prisma.authSession.deleteMany({ where: { accountId: { in: accountIds } } });
    await prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accountIds } } });
    await prisma.authAccount.deleteMany({ where: { id: { in: accountIds } } });
    await prisma.rbacRole.deleteMany({ where: { surface: 'enterprise', code: { startsWith: customRoleId } } });
    await app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

void main().then(() => {
  console.log('enterprise role lifecycle contract passed');
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
