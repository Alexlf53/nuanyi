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
    logId: string;
    operatorName: string;
    module: string;
    action: string;
    targetObject: string;
    beforeStatus: string | null;
    afterStatus: string | null;
    result: string;
    operatedAt: string;
  }>;
}

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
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

async function runOperationLogQueryContract() {
  const { app, baseUrl } = await createApp();

  try {
    const headers = {
      'content-type': 'application/json',
      'x-admin-session-account-id': 'admin-operation-log-1',
      'x-admin-session-role-code': PlatformRoleCode.PlatformAdmin,
    };
    const savedRole = await requestJson<ApiSuccess<{ roleId: string }>>(
      baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
      {
        method: 'PUT',
        headers,
        body: JSON.stringify({ permissionCodes: [PlatformPermissionCode.DashboardRead] }),
      },
    );
    assert.equal(savedRole.status, 200);

    const logs = await requestJson<ApiSuccess<OperationLogList>>(
      baseUrl,
      '/api/v1/admin/settings/operation-logs',
      { headers },
    );
    assert.equal(logs.status, 200);
    assert.equal(logs.body.success, true);
    assert.equal(logs.body.data.items.length > 0, true);

    const roleLog = logs.body.data.items.find((item) => item.targetObject.includes(PlatformRoleCode.ServiceStaff));
    assert.ok(roleLog);
    assert.equal(roleLog.operatorName, 'admin-operation-log-1');
    assert.equal(roleLog.module, '平台设置');
    assert.equal(roleLog.action, '保存角色权限');
    assert.equal(roleLog.targetObject, `角色:${PlatformRoleCode.ServiceStaff}`);
    assert.equal(roleLog.beforeStatus, null);
    assert.equal(roleLog.afterStatus, '已保存');
    assert.equal(roleLog.result, '成功');
    assert.match(roleLog.operatedAt, /^\d{4}-\d{2}-\d{2}T/);
  } finally {
    await app.close();
  }
}

if (process.argv[1]?.endsWith('operation-log-query-contract.test.ts')) {
  void runOperationLogQueryContract()
    .then(() => {
      console.log('operation log query contract passed');
    })
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
}
