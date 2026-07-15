import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { EnterpriseRoleCode, PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';
import { AppModule } from '../src/app.module';

const DATABASE_URL = process.env.DATABASE_URL?.trim();

interface ApiErrorBody {
  success: false;
  error: { code: string; message: string };
}

interface ApiSuccessBody<T = unknown> {
  success: true;
  data: T;
}

async function createApp(mode: 'header' | 'real'): Promise<{ app: INestApplication; baseUrl: string }> {
  process.env.NUNYI_API_SESSION_SOURCE_MODE = mode;
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl() };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function main() {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required for route guard coverage HTTP contract');

  const previousMode = process.env.NUNYI_API_SESSION_SOURCE_MODE;
  let runtime = await createApp('header');
  const adminHeaders = { 'x-admin-session-account-id': 'cr03-admin', 'x-admin-session-role-code': PlatformRoleCode.PlatformAdmin };
  const staffHeaders = { 'x-admin-session-account-id': 'cr03-staff', 'x-admin-session-role-code': PlatformRoleCode.ServiceStaff };
  const miniappHeaders = { 'x-miniapp-session-user-id': 'cr03-candidate' };
  const companyHeaders = { 'x-enterprise-session-company-id': 'cr03-company', 'x-enterprise-session-account-id': 'cr03-admin' };
  try {
    const adminReadNoToken = await requestJson<ApiErrorBody>(runtime.baseUrl, '/api/v1/admin/settings/operation-logs');
    assert.equal(adminReadNoToken.status, 401);
    const adminReadDenied = await requestJson<ApiErrorBody>(runtime.baseUrl, '/api/v1/admin/settings/operation-logs', { headers: staffHeaders });
    assert.equal(adminReadDenied.status, 403);
    const adminReadAllowed = await requestJson<ApiSuccessBody>(runtime.baseUrl, '/api/v1/admin/settings/operation-logs', { headers: adminHeaders });
    assert.equal(adminReadAllowed.status, 200);

    const adminWriteNoToken = await requestJson<ApiErrorBody>(runtime.baseUrl, `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ permissionCodes: [PlatformPermissionCode.DashboardRead] }) });
    assert.equal(adminWriteNoToken.status, 401);
    const adminWriteDenied = await requestJson<ApiErrorBody>(runtime.baseUrl, `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`, { method: 'PUT', headers: { ...staffHeaders, 'content-type': 'application/json' }, body: JSON.stringify({ permissionCodes: [PlatformPermissionCode.DashboardRead] }) });
    assert.equal(adminWriteDenied.status, 403);
    const adminWriteAllowed = await requestJson<ApiSuccessBody>(runtime.baseUrl, `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`, { method: 'PUT', headers: { ...adminHeaders, 'content-type': 'application/json' }, body: JSON.stringify({ permissionCodes: [PlatformPermissionCode.DashboardRead] }) });
    assert.equal(adminWriteAllowed.status, 200);

    const miniappReadNoToken = await requestJson<ApiErrorBody>(runtime.baseUrl, '/api/v1/miniapp/applications');
    assert.equal(miniappReadNoToken.status, 401);
    const miniappReadAllowed = await requestJson<ApiSuccessBody>(runtime.baseUrl, '/api/v1/miniapp/applications', { headers: miniappHeaders });
    assert.equal(miniappReadAllowed.status, 200);
    const miniappReadDenied = await requestJson<ApiErrorBody>(runtime.baseUrl, '/api/v1/miniapp/applications', { headers: { 'x-miniapp-session-user-id': '' } });
    assert.equal(miniappReadDenied.status, 401);

    const miniappWriteNoToken = await requestJson<ApiErrorBody>(runtime.baseUrl, '/api/v1/miniapp/resume/current', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: '{}' });
    assert.equal(miniappWriteNoToken.status, 401);
    const miniappWriteAllowed = await requestJson<ApiSuccessBody>(runtime.baseUrl, '/api/v1/miniapp/resume/current', { method: 'PUT', headers: { ...miniappHeaders, 'content-type': 'application/json' }, body: '{}' });
    assert.equal(miniappWriteAllowed.status, 200);
    const miniappWriteDenied = await requestJson<ApiErrorBody>(runtime.baseUrl, '/api/v1/miniapp/resume/current', { method: 'PUT', headers: { 'content-type': 'application/json', 'x-miniapp-session-user-id': '' }, body: '{}' });
    assert.equal(miniappWriteDenied.status, 401);
  } finally {
    await runtime.app.close();
  }

  const adminPhone = `1${String(Date.now()).slice(-10)}`;
  const hrPhone = `1${String(Date.now() + 1).slice(-10)}`;
  const readonlyPhone = `1${String(Date.now() + 2).slice(-10)}`;
  runtime = await createApp('header');
  try {
    const createHeaders = { 'content-type': 'application/json', ...companyHeaders };
    for (const [name, phone, roleCode] of [
      ['CR03 管理员', adminPhone, EnterpriseRoleCode.Admin],
      ['CR03 HR', hrPhone, EnterpriseRoleCode.Hr],
      ['CR03 只读', readonlyPhone, EnterpriseRoleCode.Readonly],
    ] as const) {
      const created = await requestJson<ApiSuccessBody>(runtime.baseUrl, '/api/v1/enterprise/accounts', { method: 'POST', headers: createHeaders, body: JSON.stringify({ name, phone, roleCode }) });
      assert.equal(created.status, 201, JSON.stringify(created.body));
    }
  } finally {
    await runtime.app.close();
  }

  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'header';
  runtime = await createApp('header');
  let adminToken = '';
  let hrToken = '';
  let readonlyToken = '';
  try {
    for (const [phone, target] of [[adminPhone, 'admin'], [hrPhone, 'hr'], [readonlyPhone, 'readonly']] as const) {
      const login = await requestJson<{ token: string }>(runtime.baseUrl, '/api/v1/enterprise/auth/login/password', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, password: '123456' }) });
      assert.equal(login.status, 201);
      if (target === 'admin') adminToken = login.body.token;
      if (target === 'hr') hrToken = login.body.token;
      if (target === 'readonly') readonlyToken = login.body.token;
    }
  } finally {
    await runtime.app.close();
  }

  runtime = await createApp('real');
  const realHeaders = { 'content-type': 'application/json', 'x-enterprise-session-company-id': 'cr03-company', 'x-enterprise-session-account-id': 'cr03-admin' };
  try {
    const enterpriseReadNoToken = await requestJson<ApiErrorBody>(runtime.baseUrl, '/api/v1/enterprise/workbench/summary');
    assert.equal(enterpriseReadNoToken.status, 401);
    const enterpriseReadDenied = await requestJson<ApiErrorBody>(runtime.baseUrl, '/api/v1/enterprise/interviews', { headers: { ...realHeaders, authorization: `Bearer ${readonlyToken}` } });
    assert.equal(enterpriseReadDenied.status, 403);
    const enterpriseReadAllowed = await requestJson<ApiSuccessBody>(runtime.baseUrl, '/api/v1/enterprise/workbench/summary', { headers: { ...realHeaders, authorization: `Bearer ${adminToken}` } });
    assert.equal(enterpriseReadAllowed.status, 200);

    const enterpriseWriteNoToken = await requestJson<ApiErrorBody>(runtime.baseUrl, '/api/v1/enterprise/roles/enterprise_admin', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ permissionCodes: [] }) });
    assert.equal(enterpriseWriteNoToken.status, 401);
    const roles = await requestJson<ApiSuccessBody<{ items: Array<{ roleId: string; permissionCodes: string[] }> }>>(
      runtime.baseUrl,
      '/api/v1/enterprise/roles',
      { headers: { ...realHeaders, authorization: `Bearer ${adminToken}` } },
    );
    const adminRole = roles.body.data.items.find((role) => role.roleId === EnterpriseRoleCode.Admin);
    assert.ok(adminRole);
    const enterpriseWriteDenied = await requestJson<ApiErrorBody>(runtime.baseUrl, '/api/v1/enterprise/roles/enterprise_admin', { method: 'PUT', headers: { ...realHeaders, authorization: `Bearer ${hrToken}` }, body: JSON.stringify({ permissionCodes: adminRole.permissionCodes }) });
    assert.equal(enterpriseWriteDenied.status, 403);
    const enterpriseWriteDeniedWithForgedRoleHeader = await requestJson<ApiErrorBody>(runtime.baseUrl, '/api/v1/enterprise/roles/enterprise_admin', {
      method: 'PUT',
      headers: {
        ...realHeaders,
        authorization: `Bearer ${hrToken}`,
        'x-enterprise-session-role-code': EnterpriseRoleCode.Admin,
      },
      body: JSON.stringify({ permissionCodes: adminRole.permissionCodes }),
    });
    assert.equal(enterpriseWriteDeniedWithForgedRoleHeader.status, 403);
    const enterpriseWriteAllowed = await requestJson<ApiSuccessBody>(runtime.baseUrl, '/api/v1/enterprise/roles/enterprise_admin', { method: 'PUT', headers: { ...realHeaders, authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ permissionCodes: adminRole.permissionCodes }) });
    assert.equal(enterpriseWriteAllowed.status, 200);
    const enterpriseWriteAllowedWithoutRoleHeader = await requestJson<ApiSuccessBody>(runtime.baseUrl, '/api/v1/enterprise/accounts', {
      method: 'POST',
      headers: { ...realHeaders, authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ name: 'CR03 无 roleCode 真源通过', phone: `1${String(Date.now() + 3).slice(-10)}`, roleCode: EnterpriseRoleCode.Hr }),
    });
    assert.equal(enterpriseWriteAllowedWithoutRoleHeader.status, 201);
  } finally {
    await runtime.app.close();
    if (previousMode === undefined) delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    else process.env.NUNYI_API_SESSION_SOURCE_MODE = previousMode;
  }
}

void main().then(() => console.log('rbac route guard coverage http contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
