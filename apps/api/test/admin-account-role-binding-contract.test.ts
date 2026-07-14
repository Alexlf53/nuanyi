import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';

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

async function main() {
  const phone = `138${String(Date.now()).slice(-8)}`;
  const roleId = `binding_role_${Date.now()}`;

  const runtime = await createApp();
  try {
    const created = await requestJson<ApiSuccess<AdminAccountDto>>(runtime.baseUrl, '/api/v1/admin/settings/accounts', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify({ name: '平台绑定测试账号', phone, roleId: PlatformRoleCode.ServiceStaff }),
    });
    assert.equal(created.status, 201, JSON.stringify(created.body));
    const accountId = created.body.data.accountId;

    const forbidden = await requestJson<ApiErrorBody>(runtime.baseUrl, `/api/v1/admin/settings/accounts/${accountId}/roles`, {
      headers: adminHeaders(PlatformRoleCode.ServiceStaff),
    });
    assert.equal(forbidden.status, 403, JSON.stringify(forbidden.body));

    const listed = await requestJson<ApiSuccess<{ items: AdminAccountRoleDto[] }>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${accountId}/roles`,
      { headers: adminHeaders() },
    );
    assert.equal(listed.status, 200, JSON.stringify(listed.body));
    assert.deepEqual(listed.body.data.items.map((item) => item.roleId), [PlatformRoleCode.ServiceStaff]);

    const rebound = await requestJson<ApiSuccess<AdminAccountDto>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${accountId}/roles`,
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

    const readback = await requestJson<ApiSuccess<{ items: AdminAccountRoleDto[] }>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${accountId}/roles`,
      { headers: adminHeaders() },
    );
    assert.equal(readback.status, 200, JSON.stringify(readback.body));
    assert.deepEqual(
      readback.body.data.items.map((item) => item.roleId).sort(),
      [PlatformRoleCode.Auditor, PlatformRoleCode.ServiceSupervisor],
    );

    const missing = await requestJson<ApiErrorBody>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${accountId}/roles`,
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
      `/api/v1/admin/settings/accounts/${accountId}/roles`,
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
      `/api/v1/admin/settings/accounts/${accountId}/roles`,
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
      `/api/v1/admin/settings/accounts/${accountId}/roles`,
      { headers: adminHeaders() },
    );
    assert.equal(emptyReadback.status, 200, JSON.stringify(emptyReadback.body));
    assert.deepEqual(emptyReadback.body.data.items, []);
  } finally {
    await runtime.app.close();
  }
}

void main().then(() => {
  console.log('admin account role binding contract passed');
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
