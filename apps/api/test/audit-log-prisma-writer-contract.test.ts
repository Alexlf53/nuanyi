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

interface OperationLogList {
  items: Array<{
    operatorName: string;
    module: string;
    action: string;
    targetObject: string;
    afterStatus: string | null;
    result: string;
    operatedAt: string;
  }>;
}

const DATABASE_URL = process.env.DATABASE_URL?.trim();

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required for audit log Prisma writer contract');

  process.env.NUNYI_API_AUDIT_LOG_WRITER = 'prisma';
  const app = await NestFactory.create(AppModule, { logger: false, abortOnError: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  return { app, baseUrl: await app.getUrl() };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  const body = await response.json() as T;

  return { status: response.status, body };
}

async function main() {
  const uniqueOperator = `admin-audit-log-prisma-${Date.now()}`;
  const headers = {
    'content-type': 'application/json',
    'x-admin-session-account-id': uniqueOperator,
    'x-admin-session-role-code': PlatformRoleCode.PlatformAdmin,
  };

  let runtime = await createApp();
  try {
    const savedRole = await requestJson<ApiSuccess<{ roleId: string }>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
      {
        method: 'PUT',
        headers,
        body: JSON.stringify({ permissionCodes: [PlatformPermissionCode.DashboardRead] }),
      },
    );
    assert.equal(savedRole.status, 200);
  } finally {
    await runtime.app.close();
  }

  runtime = await createApp();
  try {
    const logs = await requestJson<ApiSuccess<OperationLogList>>(
      runtime.baseUrl,
      '/api/v1/admin/settings/operation-logs',
      { headers },
    );
    assert.equal(logs.status, 200);
    assert.equal(logs.body.success, true);

    const roleLog = logs.body.data.items.find((item) => item.operatorName === uniqueOperator);
    assert.ok(roleLog, 'operation log should survive API restart through Prisma writer');
    assert.equal(roleLog.module, '平台设置');
    assert.equal(roleLog.action, '保存角色权限');
    assert.equal(roleLog.targetObject, `角色:${PlatformRoleCode.ServiceStaff}`);
    assert.equal(roleLog.afterStatus, '已保存');
    assert.equal(roleLog.result, '成功');
    assert.match(roleLog.operatedAt, /^\d{4}-\d{2}-\d{2}T/);
  } finally {
    await runtime.app.close();
  }
}

void main().then(() => {
  console.log('audit log Prisma writer contract passed');
});
