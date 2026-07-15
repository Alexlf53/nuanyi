import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { EnterpriseRoleCode, PlatformRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';

interface ApiErrorBody {
  success: false;
  error: { code: string; message: string };
}

interface ApiSuccessBody<T = unknown> {
  success: true;
  data: T;
}

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  return { app, baseUrl: await app.getUrl() };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

function assertForbidden(body: ApiErrorBody) {
  assert.equal(body.success, false);
  assert.equal(body.error.code, 'AUTH_PERMISSION_DENIED');
}

async function main() {
  const previousMode = process.env.NUNYI_API_SESSION_SOURCE_MODE;
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'header';

  const { app, baseUrl } = await createApp();
  try {
    const adminHeaders = {
      'x-admin-session-account-id': 'role-read-admin',
      'x-admin-session-role-code': PlatformRoleCode.PlatformAdmin,
    };
    const staffHeaders = {
      'x-admin-session-account-id': 'role-read-staff',
      'x-admin-session-role-code': PlatformRoleCode.ServiceStaff,
    };
    const enterpriseAdminHeaders = {
      'x-enterprise-session-company-id': 'role-read-company',
      'x-enterprise-session-account-id': 'role-read-enterprise-admin',
      'x-enterprise-session-role-code': EnterpriseRoleCode.Admin,
    };
    const enterpriseHrHeaders = {
      'x-enterprise-session-company-id': 'role-read-company',
      'x-enterprise-session-account-id': 'role-read-enterprise-hr',
      'x-enterprise-session-role-code': EnterpriseRoleCode.Hr,
    };

    const adminListUnauthenticated = await requestJson<ApiErrorBody>(baseUrl, '/api/v1/admin/settings/roles');
    assert.equal(adminListUnauthenticated.status, 401);
    const adminListForbidden = await requestJson<ApiErrorBody>(baseUrl, '/api/v1/admin/settings/roles', { headers: staffHeaders });
    assert.equal(adminListForbidden.status, 403);
    assertForbidden(adminListForbidden.body);
    const adminListAllowed = await requestJson<ApiSuccessBody>(baseUrl, '/api/v1/admin/settings/roles', { headers: adminHeaders });
    assert.equal(adminListAllowed.status, 200);

    const adminDetailUnauthenticated = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
    );
    assert.equal(adminDetailUnauthenticated.status, 401);
    const adminDetailForbidden = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
      { headers: staffHeaders },
    );
    assert.equal(adminDetailForbidden.status, 403);
    assertForbidden(adminDetailForbidden.body);
    const adminDetailAllowed = await requestJson<ApiSuccessBody>(
      baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
      { headers: adminHeaders },
    );
    assert.equal(adminDetailAllowed.status, 200);

    const enterpriseListUnauthenticated = await requestJson<ApiErrorBody>(baseUrl, '/api/v1/enterprise/roles');
    assert.equal(enterpriseListUnauthenticated.status, 401);
    const enterpriseListForbidden = await requestJson<ApiErrorBody>(baseUrl, '/api/v1/enterprise/roles', {
      headers: enterpriseHrHeaders,
    });
    assert.equal(enterpriseListForbidden.status, 403);
    assertForbidden(enterpriseListForbidden.body);
    const enterpriseListAllowed = await requestJson<ApiSuccessBody>(baseUrl, '/api/v1/enterprise/roles', {
      headers: enterpriseAdminHeaders,
    });
    assert.equal(enterpriseListAllowed.status, 200);
  } finally {
    await app.close();
    if (previousMode === undefined) delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    else process.env.NUNYI_API_SESSION_SOURCE_MODE = previousMode;
  }
}

void main().then(() => console.log('rbac role read guard http contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
