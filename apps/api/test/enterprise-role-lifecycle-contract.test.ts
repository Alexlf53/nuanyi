import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { EnterprisePermissionCode, EnterpriseRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';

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

function adminHeaders(companyId: string): Record<string, string> {
  return {
    'content-type': 'application/json',
    'x-enterprise-session-company-id': companyId,
    'x-enterprise-session-account-id': `enterprise-role-lifecycle-admin-${companyId}`,
    'x-enterprise-session-role-code': EnterpriseRoleCode.Admin,
  };
}

function hrHeaders(companyId: string): Record<string, string> {
  return {
    'content-type': 'application/json',
    'x-enterprise-session-company-id': companyId,
    'x-enterprise-session-account-id': `enterprise-role-lifecycle-hr-${companyId}`,
    'x-enterprise-session-role-code': EnterpriseRoleCode.Hr,
  };
}

function assertMessageContains(body: ApiErrorBody, expected: string) {
  assert.equal(JSON.stringify(body).includes(expected), true);
}

async function main() {
  const companyId = `enterprise-role-lifecycle-${Date.now()}`;
  const customRoleId = `custom_enterprise_role_${Date.now()}`;
  const boundPhone = `1${String(Date.now()).slice(-10)}`;

  const { app, baseUrl } = await createApp();
  try {
    const created = await requestJson<ApiSuccess<EnterpriseRoleDto>>(
      baseUrl,
      '/api/v1/enterprise/roles',
      {
        method: 'POST',
        headers: adminHeaders(companyId),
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
        headers: hrHeaders(companyId),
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
        headers: adminHeaders(companyId),
        body: JSON.stringify({ roleStatus: 'disabled' }),
      },
    );
    assert.equal(disabled.status, 200, JSON.stringify(disabled.body));
    assert.equal(disabled.body.data.statusLabel, '停用');

    const listed = await requestJson<ApiSuccess<{ items: EnterpriseRoleDto[] }>>(
      baseUrl,
      '/api/v1/enterprise/roles',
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
        headers: adminHeaders(companyId),
      },
    );
    assert.equal(deleteProtected.status, 409, JSON.stringify(deleteProtected.body));
    assertMessageContains(deleteProtected.body, '受保护角色不允许删除');

    const disableProtected = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/enterprise/roles/${EnterpriseRoleCode.Hr}/status`,
      {
        method: 'PATCH',
        headers: adminHeaders(companyId),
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
        headers: adminHeaders(companyId),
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
        headers: adminHeaders(companyId),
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
        headers: adminHeaders(companyId),
        body: JSON.stringify({ roleIds: [boundRoleId] }),
      },
    );
    assert.equal(bindCustomRole.status, 200, JSON.stringify(bindCustomRole.body));

    const deleteBound = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/enterprise/roles/${boundRoleId}`,
      {
        method: 'DELETE',
        headers: adminHeaders(companyId),
      },
    );
    assert.equal(deleteBound.status, 409, JSON.stringify(deleteBound.body));
    assertMessageContains(deleteBound.body, '已绑定账号的角色不允许删除');

    const invalidStatus = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/enterprise/roles/${customRoleId}/status`,
      {
        method: 'PATCH',
        headers: adminHeaders(companyId),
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
        headers: adminHeaders(companyId),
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
        headers: adminHeaders(companyId),
      },
    );
    assert.equal(deleted.status, 200, JSON.stringify(deleted.body));
    assert.deepEqual(deleted.body.data, { deleted: true });
  } finally {
    await app.close();
  }
}

void main().then(() => {
  console.log('enterprise role lifecycle contract passed');
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
