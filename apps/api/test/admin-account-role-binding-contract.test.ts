import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';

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

interface AdminAccountRoleDto {
  roleId: string;
  roleName: string;
  roleStatus: 'active' | 'disabled';
  protected: boolean;
}

interface AdminAccountDto {
  accountId: string;
  name: string;
  phone: string;
  status: 'active' | 'disabled';
  roles: AdminAccountRoleDto[];
}

async function createApp(mode: 'header' | 'real' = 'header'): Promise<{ app: INestApplication; baseUrl: string; prisma: PrismaService }> {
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

function adminHeaders(roleCode: PlatformRoleCode = PlatformRoleCode.PlatformAdmin): Record<string, string> {
  return {
    'content-type': 'application/json',
    'x-admin-session-account-id': 'admin-account-role-binding-root',
    'x-admin-session-role-code': roleCode,
  };
}

function assertMessageContains(body: ApiErrorBody, expected: string) {
  assert.equal(JSON.stringify(body).includes(expected), true);
}

function uniquePhone(prefix: '136' | '137' | '138'): string {
  return `${prefix}${randomUUID().replace(/\D/g, '').slice(0, 8)}`;
}

async function main() {
  const phone = uniquePhone('138');
  const realWriterPhone = uniquePhone('137');
  const realLowPrivilegePhone = uniquePhone('136');
  const roleId = `binding_role_${Date.now()}`;
  const writerToken = `admin-account-binding-writer-${randomUUID()}`;
  const lowPrivilegeToken = `admin-account-binding-low-${randomUUID()}`;
  let targetAccountId = '';
  let writerAccountId = '';
  let lowPrivilegeAccountId = '';

  let runtime = await createApp('header');
  try {
    const created = await requestJson<ApiSuccess<AdminAccountDto>>(runtime.baseUrl, '/api/v1/admin/settings/accounts', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify({ name: '平台绑定测试账号', phone, roleId: PlatformRoleCode.ServiceStaff }),
    });
    assert.equal(created.status, 201, JSON.stringify(created.body));
    targetAccountId = created.body.data.accountId;
    assert.equal('roleCode' in created.body.data, false);

    const scalarAfterCreate = await runtime.prisma.$queryRawUnsafe<Array<{ roleCode: string | null }>>(
      'select "roleCode" from auth_accounts where "id" = $1',
      targetAccountId,
    );
    assert.equal(scalarAfterCreate[0]?.roleCode, null);

    const forbidden = await requestJson<ApiErrorBody>(runtime.baseUrl, `/api/v1/admin/settings/accounts/${targetAccountId}/roles`, {
      headers: adminHeaders(PlatformRoleCode.ServiceStaff),
    });
    assert.equal(forbidden.status, 403, JSON.stringify(forbidden.body));

    const listed = await requestJson<ApiSuccess<{ items: AdminAccountRoleDto[] }>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${targetAccountId}/roles`,
      { headers: adminHeaders() },
    );
    assert.equal(listed.status, 200, JSON.stringify(listed.body));
    assert.deepEqual(listed.body.data.items.map((item) => item.roleId), [PlatformRoleCode.ServiceStaff]);

    const rebound = await requestJson<ApiSuccess<AdminAccountDto>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${targetAccountId}/roles`,
      {
        method: 'PUT',
        headers: adminHeaders(),
        body: JSON.stringify({ roleIds: [PlatformRoleCode.ServiceSupervisor, PlatformRoleCode.Auditor] }),
      },
    );
    assert.equal(rebound.status, 200, JSON.stringify(rebound.body));
    assert.deepEqual(
      rebound.body.data.roles.map((item) => item.roleId).sort(),
      [PlatformRoleCode.Auditor, PlatformRoleCode.ServiceSupervisor],
    );

    const scalarAfterReplace = await runtime.prisma.$queryRawUnsafe<Array<{ roleCode: string | null }>>(
      'select "roleCode" from auth_accounts where "id" = $1',
      targetAccountId,
    );
    assert.equal(scalarAfterReplace[0]?.roleCode, null);

    const readback = await requestJson<ApiSuccess<{ items: AdminAccountRoleDto[] }>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${targetAccountId}/roles`,
      { headers: adminHeaders() },
    );
    assert.equal(readback.status, 200, JSON.stringify(readback.body));
    assert.deepEqual(
      readback.body.data.items.map((item) => item.roleId).sort(),
      [PlatformRoleCode.Auditor, PlatformRoleCode.ServiceSupervisor],
    );

    const missing = await requestJson<ApiErrorBody>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${targetAccountId}/roles`,
      {
        method: 'PUT',
        headers: adminHeaders(),
        body: JSON.stringify({ roleIds: ['missing_platform_role'] }),
      },
    );
    assert.equal(missing.status, 404, JSON.stringify(missing.body));
    assertMessageContains(missing.body, '角色不存在');

    const customRole = await requestJson<ApiSuccess<{ roleId: string }>>(
      runtime.baseUrl,
      '/api/v1/admin/settings/roles',
      {
        method: 'POST',
        headers: adminHeaders(),
        body: JSON.stringify({
          roleId,
          roleName: '绑定停用测试角色',
          permissionCodes: [PlatformPermissionCode.DashboardRead],
        }),
      },
    );
    assert.equal(customRole.status, 201, JSON.stringify(customRole.body));

    const disabledRole = await requestJson<ApiSuccess<{ roleStatus: 'active' | 'disabled' }>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${roleId}/status`,
      {
        method: 'PATCH',
        headers: adminHeaders(),
        body: JSON.stringify({ roleStatus: 'disabled' }),
      },
    );
    assert.equal(disabledRole.status, 200, JSON.stringify(disabledRole.body));
    assert.equal(disabledRole.body.data.roleStatus, 'disabled');

    const disabledBind = await requestJson<ApiErrorBody>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${targetAccountId}/roles`,
      {
        method: 'PUT',
        headers: adminHeaders(),
        body: JSON.stringify({ roleIds: [roleId] }),
      },
    );
    assert.equal(disabledBind.status, 409, JSON.stringify(disabledBind.body));
    assertMessageContains(disabledBind.body, '停用角色不允许绑定');

    const unbound = await requestJson<ApiSuccess<AdminAccountDto>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${targetAccountId}/roles`,
      {
        method: 'PUT',
        headers: adminHeaders(),
        body: JSON.stringify({ roleIds: [] }),
      },
    );
    assert.equal(unbound.status, 200, JSON.stringify(unbound.body));
    assert.deepEqual(unbound.body.data.roles, []);

    const emptyReadback = await requestJson<ApiSuccess<{ items: AdminAccountRoleDto[] }>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${targetAccountId}/roles`,
      { headers: adminHeaders() },
    );
    assert.equal(emptyReadback.status, 200, JSON.stringify(emptyReadback.body));
    assert.deepEqual(emptyReadback.body.data.items, []);

    const realWriter = await requestJson<ApiSuccess<AdminAccountDto>>(runtime.baseUrl, '/api/v1/admin/settings/accounts', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify({ name: '平台 persisted 绑定管理员', phone: realWriterPhone, roleId: PlatformRoleCode.PlatformAdmin }),
    });
    assert.equal(realWriter.status, 201, JSON.stringify(realWriter.body));
    writerAccountId = realWriter.body.data.accountId;

    const lowPrivilege = await requestJson<ApiSuccess<AdminAccountDto>>(runtime.baseUrl, '/api/v1/admin/settings/accounts', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify({ name: '平台 persisted 绑定低权限', phone: realLowPrivilegePhone, roleId: PlatformRoleCode.ServiceStaff }),
    });
    assert.equal(lowPrivilege.status, 201, JSON.stringify(lowPrivilege.body));
    lowPrivilegeAccountId = lowPrivilege.body.data.accountId;

    await runtime.prisma.authSession.upsert({
      where: { token: writerToken },
      create: {
        token: writerToken,
        surface: 'admin',
        accountId: writerAccountId,
        roleCode: PlatformRoleCode.PlatformAdmin,
        mustChangePassword: true,
      },
      update: {
        accountId: writerAccountId,
        roleCode: PlatformRoleCode.PlatformAdmin,
        mustChangePassword: true,
      },
    });

    await runtime.prisma.authSession.upsert({
      where: { token: lowPrivilegeToken },
      create: {
        token: lowPrivilegeToken,
        surface: 'admin',
        accountId: lowPrivilegeAccountId,
        roleCode: PlatformRoleCode.ServiceStaff,
        mustChangePassword: true,
      },
      update: {
        accountId: lowPrivilegeAccountId,
        roleCode: PlatformRoleCode.ServiceStaff,
        mustChangePassword: true,
      },
    });
  } finally {
    await runtime.app.close();
  }

  runtime = await createApp('real');
  try {
    const replaceByPersistedAdmin = await requestJson<ApiSuccess<AdminAccountDto>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${targetAccountId}/roles`,
      {
        method: 'PUT',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${writerToken}`,
          'x-admin-session-account-id': writerAccountId,
        },
        body: JSON.stringify({ roleIds: [PlatformRoleCode.ServiceSupervisor, PlatformRoleCode.Auditor] }),
      },
    );
    assert.equal(replaceByPersistedAdmin.status, 200, JSON.stringify(replaceByPersistedAdmin.body));

    const forgedRoleHeaderDenied = await requestJson<ApiErrorBody>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${targetAccountId}/roles`,
      {
        method: 'PUT',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${lowPrivilegeToken}`,
          'x-admin-session-account-id': lowPrivilegeAccountId,
          'x-admin-session-role-code': PlatformRoleCode.PlatformAdmin,
        },
        body: JSON.stringify({ roleIds: [PlatformRoleCode.ServiceStaff] }),
      },
    );
    assert.equal(forgedRoleHeaderDenied.status, 403, JSON.stringify(forgedRoleHeaderDenied.body));
    assert.equal(forgedRoleHeaderDenied.body.error?.code, 'AUTH_PERMISSION_DENIED');
  } finally {
    await runtime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
  }
}

void main().then(() => {
  console.log('admin account role binding contract passed');
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
