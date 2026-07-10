import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiErrorBody {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

interface AdminRoleDto {
  roleId: string;
  permissionCodes: string[];
}

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  return { app, baseUrl: await app.getUrl() };
}

export async function runRbacRuntimeEnforcementContract() {
  const { app, baseUrl } = await createApp();

  try {
    const denied = await requestJson<ApiErrorBody | ApiSuccess<AdminRoleDto>>(
      baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
      {
        method: 'PUT',
        headers: {
          'content-type': 'application/json',
          'x-admin-session-account-id': 'admin-rbac-runtime-staff',
          'x-admin-session-role-code': PlatformRoleCode.ServiceStaff,
        },
        body: JSON.stringify({ permissionCodes: [PlatformPermissionCode.DashboardRead] }),
      },
    );
    assert.equal(denied.status, 403);
    assert.deepEqual(denied.body, {
      success: false,
      error: {
        code: 'AUTH_PERMISSION_DENIED',
        message: '没有操作权限',
      },
    });

    const allowed = await requestJson<ApiSuccess<AdminRoleDto>>(
      baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
      {
        method: 'PUT',
        headers: {
          'content-type': 'application/json',
          'x-admin-session-account-id': 'admin-rbac-runtime-admin',
          'x-admin-session-role-code': PlatformRoleCode.PlatformAdmin,
        },
        body: JSON.stringify({ permissionCodes: [PlatformPermissionCode.DashboardRead] }),
      },
    );
    assert.equal(allowed.status, 200);
    assert.equal(allowed.body.data.roleId, PlatformRoleCode.ServiceStaff);
    assert.deepEqual(allowed.body.data.permissionCodes, [PlatformPermissionCode.DashboardRead]);
  } finally {
    await app.close();
  }
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);

  return {
    status: response.status,
    body: await response.json() as T,
  };
}

if (process.argv[1]?.endsWith('rbac-runtime-enforcement-contract.test.ts')) {
  void runRbacRuntimeEnforcementContract().then(() => {
    console.log('rbac runtime enforcement contract passed');
  });
}
